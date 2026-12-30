package tn.esprit.uniride.chatbot.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import tn.esprit.uniride.chatbot.client.*;
import tn.esprit.uniride.chatbot.dto.*;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Reads UniRide's data from the other microservices (OpenFeign, read only).
 * Rides, users and reviews are visible to everyone. Bookings, payments, complaints and
 * notifications are personal: a normal user only gets their own, an admin gets all of them.
 */
@Service
public class UniRideDataService {

    /** Limits the size (so the cost) of what is sent to Groq. */
    private static final int MAX_ROWS = 30;

    private final UserClient userClient;
    private final RideClient rideClient;
    private final BookingClient bookingClient;
    private final PaymentClient paymentClient;
    private final ReviewClient reviewClient;
    private final ComplaintClient complaintClient;
    private final NotificationClient notificationClient;
    private final ObjectMapper objectMapper;

    public UniRideDataService(UserClient userClient, RideClient rideClient, BookingClient bookingClient,
                              PaymentClient paymentClient, ReviewClient reviewClient, ComplaintClient complaintClient,
                              NotificationClient notificationClient, ObjectMapper objectMapper) {
        this.userClient = userClient;
        this.rideClient = rideClient;
        this.bookingClient = bookingClient;
        this.paymentClient = paymentClient;
        this.reviewClient = reviewClient;
        this.complaintClient = complaintClient;
        this.notificationClient = notificationClient;
        this.objectMapper = objectMapper;
    }

    /** The user-service record of the signed-in account (same email in Keycloak), or null. */
    public UserDto findUserByEmail(String email) {
        return userClient.findAll().stream()
                .filter(u -> u.email() != null && u.email().equalsIgnoreCase(email))
                .findFirst().orElse(null);
    }

    /** Returns {"total": n, "rows": [...]} as JSON: the newest rows of one resource that contain the search text. */
    public String read(String resource, String search, Long myId, boolean admin) throws JsonProcessingException {
        List<?> rows = switch (resource) {
            case "users" -> userClient.findAll();
            case "rides" -> ridesWithSeatsLeft();
            case "reviews" -> reviewClient.findAll();
            case "bookings" -> bookingClient.findAll().stream().filter(b -> admin || b.passengerId().equals(myId)).toList();
            case "payments" -> paymentClient.findAll().stream().filter(p -> admin || p.userId().equals(myId)).toList();
            case "complaints" -> complaintClient.findAll().stream().filter(c -> admin || c.userId().equals(myId)).toList();
            case "notifications" -> notificationClient.findAll().stream().filter(n -> admin || n.userId().equals(myId)).toList();
            default -> throw new IllegalArgumentException("Unknown resource " + resource);
        };

        List<String> found = new ArrayList<>();
        for (Object row : rows) {
            String json = objectMapper.writeValueAsString(row);
            if (search == null || json.toLowerCase().contains(search.toLowerCase())) {
                found.add(json);
            }
        }
        Collections.reverse(found); // newest first
        List<String> sent = found.subList(0, Math.min(MAX_ROWS, found.size()));
        return "{\"total\":" + found.size() + ",\"rows\":[" + String.join(",", sent) + "]}";
    }

    /** availableSeats becomes the seats left: same rule as booking-service (cancelled bookings do not count). */
    private List<RideDto> ridesWithSeatsLeft() {
        List<BookingDto> bookings = bookingClient.findAll();
        return rideClient.findAll().stream().map(ride -> {
            int booked = bookings.stream()
                    .filter(b -> b.rideId().equals(ride.id()) && !"CANCELLED".equals(b.status()))
                    .mapToInt(BookingDto::seats).sum();
            return ride.withAvailableSeats(Math.max(ride.availableSeats() - booked, 0));
        }).toList();
    }

    /** Describes read() to the model, which decides by itself when to call it ("tool calling"). */
    public List<Map<String, Object>> tools() {
        return List.of(Map.of(
                "type", "function",
                "function", Map.of(
                        "name", "read_data",
                        "description", "Reads the current UniRide data. Rows are linked by ids: a ride has a driverId (users) and "
                                + "availableSeats is its number of seats left, "
                                + "a booking a rideId and a passengerId, a payment a bookingId, a review a rideId and a driverId. "
                                + "Only the 30 newest rows are returned, total is the real number of matching rows.",
                        "parameters", Map.of(
                                "type", "object",
                                "properties", Map.of(
                                        "resource", Map.of("type", "string", "enum",
                                                List.of("rides", "users", "reviews", "bookings", "payments", "complaints", "notifications")),
                                        "search", Map.of("type", "string",
                                                "description", "Optional: keep only the rows containing this exact text, e.g. a city or a status")),
                                "required", List.of("resource")))));
    }
}

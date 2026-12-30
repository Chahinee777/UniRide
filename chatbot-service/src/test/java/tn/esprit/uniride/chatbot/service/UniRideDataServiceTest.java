package tn.esprit.uniride.chatbot.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import tn.esprit.uniride.chatbot.client.BookingClient;
import tn.esprit.uniride.chatbot.client.RideClient;
import tn.esprit.uniride.chatbot.client.UserClient;
import tn.esprit.uniride.chatbot.dto.BookingDto;
import tn.esprit.uniride.chatbot.dto.RideDto;
import tn.esprit.uniride.chatbot.dto.UserDto;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class UniRideDataServiceTest {

    private final UserClient users = () -> List.of(new UserDto(1L, "Ali", "Ben Salah", "ESPRIT", "STUDENT", "ali@uniride.tn"));
    private final BookingClient bookings = () -> List.of(
            new BookingDto(10L, 5L, 1L, 2, "CONFIRMED", null),
            new BookingDto(11L, 5L, 2L, 1, "PENDING", null),
            new BookingDto(12L, 5L, 2L, 1, "CANCELLED", null));
    private final RideClient rides = () -> List.of(
            new RideDto(5L, 3L, "Tunis", "Ghazela", null, 4, null, null, "OPEN"));

    private final UniRideDataService service =
            new UniRideDataService(users, rides, bookings, null, null, null, null, new ObjectMapper());

    @Test
    void aUserOnlyGetsTheirOwnBookings() throws Exception {
        assertThat(service.read("bookings", null, 1L, false)).contains("\"total\":1", "\"id\":10").doesNotContain("\"id\":11");
        assertThat(service.read("bookings", null, null, false)).contains("\"total\":0");
    }

    @Test
    void anAdminGetsAllBookingsAndCanSearch() throws Exception {
        assertThat(service.read("bookings", null, null, true)).contains("\"total\":3");
        assertThat(service.read("bookings", "pending", null, true)).contains("\"total\":1", "\"id\":11");
    }

    @Test
    void emailsAreNeverInTheData() throws Exception {
        assertThat(service.findUserByEmail("ALI@uniride.tn").id()).isEqualTo(1L);
        assertThat(service.read("users", null, 1L, true)).contains("Ali").doesNotContain("@");
    }

    @Test
    void ridesShowTheSeatsLeft() throws Exception {
        assertThat(service.read("rides", null, null, false)).contains("\"availableSeats\":1");
    }
}

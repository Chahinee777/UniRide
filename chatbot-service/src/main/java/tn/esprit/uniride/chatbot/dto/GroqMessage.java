package tn.esprit.uniride.chatbot.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

/** One message of the Groq chat API. toolCalls = the data the model asks for, toolCallId = our answer to one of them. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record GroqMessage(String role, String content,
                          @JsonProperty("tool_calls") List<ToolCall> toolCalls,
                          @JsonProperty("tool_call_id") String toolCallId) {

    public GroqMessage(String role, String content) {
        this(role, content, null, null);
    }

    public record ToolCall(String id, String type, Function function) {
    }

    /** arguments is a JSON text, for example {"resource":"rides","search":"Tunis"} */
    public record Function(String name, String arguments) {
    }
}

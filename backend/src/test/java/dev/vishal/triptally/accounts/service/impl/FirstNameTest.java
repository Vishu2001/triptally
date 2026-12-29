package dev.vishal.triptally.accounts.service.impl;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import dev.vishal.triptally.polls.dto.NewVote;
import jakarta.validation.Validation;
import jakarta.validation.Validator;

/** People type anything as their name at Google, and friends read it next to a vote. */
class FirstNameTest {

    private static final Validator RULES = Validation.buildDefaultValidatorFactory().getValidator();

    @ParameterizedTest
    @CsvSource(delimiter = '|', textBlock = """
            Santosh                              | Santosh
            Mary-Jane O’Neil                     | Mary-Jane O’Neil
            रिया                                   | रिया
            😎 Rahul 🔥                          | Rahul
            www.spam.example/buy                 | www spam example buy
            <b>Aman</b>                          | b Aman b
            Raja Rajeswari Venkata Subramaniam   | Raja Rajeswari Venkata S
            🔥🔥                                 | Friend
            """)
    void isTidiedUp(String typed, String shown) {
        assertThat(AccountServiceImpl.firstName(typed)).isEqualTo(shown);
    }

    @Test
    void alwaysPassesForANameInAPoll() {
        for (String typed : List.of("", " ", "...", "-Aman", "K2", "ശ്രീ\u200Dയ", "a".repeat(300), "𝒱𝒾𝓈𝒽𝒶𝓁".repeat(5), "O'Neil\nBCC: x")) {
            assertThat(RULES.validate(new NewVote(UUID.randomUUID(), AccountServiceImpl.firstName(typed), "goa"))).as(typed).isEmpty();
        }
    }
}

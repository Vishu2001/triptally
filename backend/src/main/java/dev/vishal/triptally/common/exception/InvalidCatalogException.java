package dev.vishal.triptally.common.exception;

import java.util.List;

/** A catalog that can't be used: unreadable JSON, or prices that make no sense. Mapped to 400. */
public class InvalidCatalogException extends RuntimeException {

    private final List<String> problems;

    public InvalidCatalogException(List<String> problems) {
        super("The catalog has " + problems.size() + " problem" + (problems.size() == 1 ? "" : "s") + ": "
                + String.join("; ", problems.subList(0, Math.min(3, problems.size()))));
        this.problems = List.copyOf(problems);
    }

    public List<String> problems() {
        return problems;
    }
}

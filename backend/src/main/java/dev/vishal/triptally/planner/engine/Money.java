package dev.vishal.triptally.planner.engine;

/** Formats rupees the Indian way: ₹1,23,456 (Java's DecimalFormat can't do the 2-digit groups). */
public final class Money {

    private Money() {
    }

    public static String inr(double amount) {
        long value = Math.round(amount);
        String digits = Long.toString(Math.abs(value));
        StringBuilder out = new StringBuilder();
        int len = digits.length();
        for (int i = 0; i < len; i++) {
            int fromRight = len - i;
            out.append(digits.charAt(i));
            if (fromRight > 1 && (fromRight == 4 || (fromRight > 4 && fromRight % 2 == 0))) {
                out.append(',');
            }
        }
        return (value < 0 ? "-₹" : "₹") + out;
    }
}

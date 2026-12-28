package dev.ekart.common;

import java.math.BigDecimal;

/** Money on the wire: a decimal string in rupees, never a float. Stored as paise. */
public record Money(String amount, String currency) {
    public static Money ofPaise(long paise) {
        return new Money(BigDecimal.valueOf(paise, 2).toPlainString(), "INR");
    }

    public long toPaise() {
        return new BigDecimal(amount).movePointRight(2).longValueExact();
    }
}

package com.lisovskyi.backend.booking.internal;

public enum BookingStatus {
    CONFIRMED,
    PENDING,
    CANCELLED;

    public boolean canTransitionTo(BookingStatus next) {
        if (next == null) {
            return false;
        }

        return switch(this) {
            case PENDING -> next == CONFIRMED || next == CANCELLED;
            case CONFIRMED, CANCELLED -> false;
        };
    }
}

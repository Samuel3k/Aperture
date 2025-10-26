use std::sync::atomic::AtomicI64;
use std::sync::atomic::Ordering;

use crate::token::SerialId;

pub struct MonotonicSeq(AtomicI64);

impl MonotonicSeq {
    /// start at `start` e.g. 0
    pub const fn new(start: SerialId) -> Self {
        Self(AtomicI64::new(start))
    }

    /// get the next sequence number (unique, globally increasing mod 2^64).
    /// returns the *previous* value
    #[inline]
    pub fn next(&self) -> SerialId {
        self.0.fetch_add(1, Ordering::Relaxed)
    }

    /// observe current value without advancing.
    #[inline]
    pub fn peek(&self) -> SerialId {
        self.0.load(Ordering::Relaxed)
    }

    /// ensure the counter is at least `min` (e.g. for restoring)
    /// no-op if already >= min. remains monotonic
    #[inline]
    pub fn set_at_least(&self, min: SerialId) {
        let _ = self
            .0
            .fetch_update(Ordering::Relaxed, Ordering::Relaxed, |cur| {
                (cur < min).then_some(min)
            });
    }
}

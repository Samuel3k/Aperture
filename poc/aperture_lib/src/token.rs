//! we use many different tokens,
//! this is an interface to have the underlying implementation swappable

/// a token, generic for now, later we might want to generate it based on salts
/// or env info
pub type Token = String;

/// token sent by client to authorise access to a session.
/// can be hash of uname + pwd ?
pub type AuthToken = Token;

// todo: turn type into struct ?
pub type ProjectId = Token;

/// idempotency
pub type IdempKey = Token;

/// for request-response matching, just a number, might change later
pub type SerialId = u64;

//! # structs and types for connections:
//! - BE--CH
//! - BE--SC
//! - ...

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ConnectionState {
    /// just created, no communication has occured yet
    New,
    /// after hello
    Initialised,
    /// self-explanatory
    Authorised,
    /// no more connection, should free up resources
    Closed,
}

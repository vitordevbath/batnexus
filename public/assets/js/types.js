/**
 * Shared API/domain types. PDO returns DECIMAL columns as numeric
 * strings (to preserve precision), so monetary/coordinate fields are
 * typed as `string` and converted with Number() at the point of use.
 */
export {};

# Security Specification & Invariants

## Data Invariants
1. A booking must have valid travelType ('Flight', 'Train', or 'Bus').
2. Cities (`from` and `to`) must be non-empty strings under 100 characters.
3. Travel date must be valid string format.
4. If `userId` is specified, it must match `request.auth.uid` or be an authenticated user.
5. PNR code must be alphanumeric and under 16 characters.

## Dirty Dozen Security Threat Payloads
1. Unauthenticated write to `/bookings/maliciousDoc`
2. Overwriting another user's existing booking without ownership
3. Injecting 10MB payload into `from` or `to` city field
4. Setting illegal `travelType` like "Rocket" or "Teleport"
5. Tampering with immutable `bookedAt` or `id` fields
6. Spoofing owner UID to steal or delete records
7. Injecting arbitrary HTML or script tags into `passengerNames`
8. Bypassing schema validation with shadow/ghost fields
9. Performing list queries without proper index boundaries
10. Setting negative `passengersCount`
11. Privilege escalation attempting to access admin paths
12. Attempting to bypass status lock on finished bookings

## Verification
Rules version 2 will enforce authentication, valid string lengths, valid enum types, and field ownership.

# Backend Database Schema Outline

To support the Blood Donor Web Application, ensuring privacy, accurate location querying, and secure registration, we recommend a robust relational or document-based database. Below is a detailed outline of an SQL-based schema (e.g., PostgreSQL natively supports geospatial queries with PostGIS).

## 1. Donors Table (`donors`)
This is the core table containing donor information, location, and availability status.

| Column Name        | Data Type          | Constraints / Notes                                              |
|--------------------|--------------------|------------------------------------------------------------------|
| `id`               | UUID / INT         | Primary Key, Auto-increment or UUID                              |
| `full_name`        | VARCHAR(100)       | Not Null                                                         |
| `phone_number`     | VARCHAR(20)        | Unique, Not Null. Indexed for fast lookup.                       |
| `blood_group`      | VARCHAR(5)         | Not Null (e.g., A+, O-, B+)                                      |
| `city`             | VARCHAR(100)       | Primary city (e.g., Lahore, Karachi)                             |
| `latitude`         | DECIMAL(9,6)       | Latitude derived from auto-complete / Map API                    |
| `longitude`        | DECIMAL(9,6)       | Longitude derived from auto-complete / Map API                   |
| `location_geo`     | GEOMETRY(Point)    | Spatial index for up to 15km radius searches (PostGIS)           |
| `is_available`     | BOOLEAN            | Default TRUE. Toggled off if resting after donation.             |
| `is_verified`      | BOOLEAN            | Default FALSE. Set to TRUE after OTP verification.               |
| `last_donated_at`  | TIMESTAMP          | Nullable. Used to enforce safe gap between donations (e.g., 90d) |
| `created_at`       | TIMESTAMP          | Default CURRENT_TIMESTAMP                                        |
| `updated_at`       | TIMESTAMP          | Default CURRENT_TIMESTAMP, updates on change                     |

## 2. Hospitals Table (`hospitals`)
To facilitate the location auto-complete feature and act as the center point for the radius search.

| Column Name        | Data Type          | Constraints / Notes                                              |
|--------------------|--------------------|------------------------------------------------------------------|
| `id`               | UUID / INT         | Primary Key                                                      |
| `name`             | VARCHAR(150)       | E.g., Mayo Hospital, Jinnah Hospital                             |
| `city`             | VARCHAR(100)       | E.g., Lahore, Karachi                                            |
| `latitude`         | DECIMAL(9,6)       | Not Null                                                         |
| `longitude`        | DECIMAL(9,6)       | Not Null                                                         |
| `location_geo`     | GEOMETRY(Point)    | Spatial index for reference calculation                          |
| `type`             | VARCHAR(50)        | 'Government' or 'Private'                                        |

## 3. OTP Verifications Table (`otp_verifications`)
Handles the secure authentication process for donors.

| Column Name        | Data Type          | Constraints / Notes                                              |
|--------------------|--------------------|------------------------------------------------------------------|
| `id`               | UUID / INT         | Primary Key                                                      |
| `phone_number`     | VARCHAR(20)        | Foreign Key referencing donors(phone_number) (optional)          |
| `otp_code`         | VARCHAR(6)         | Hashed or plain (temporary), Not Null                            |
| `expires_at`       | TIMESTAMP          | Normally 5-10 minutes from creation                              |
| `is_used`          | BOOLEAN            | Default FALSE                                                    |

## 4. Blood Requests Table (`blood_requests`) (Optional but Recommended)
Tracks cases over time, analytics, and possible broadcast SMS features.

| Column Name        | Data Type          | Constraints / Notes                                              |
|--------------------|--------------------|------------------------------------------------------------------|
| `id`               | UUID / INT         | Primary Key                                                      |
| `patient_name`     | VARCHAR(100)       | Not Null                                                         |
| `blood_group_req`  | VARCHAR(5)         | Not Null                                                         |
| `hospital_id`      | UUID / INT         | Foreign Key referencing hospitals(id)                            |
| `contact_number`   | VARCHAR(20)        | Patient/Attendant contact                                        |
| `urgency_level`    | VARCHAR(20)        | 'Normal', 'High', 'Critical'                                     |
| `status`           | VARCHAR(20)        | 'Pending', 'Fulfilled', 'Cancelled'                              |
| `created_at`       | TIMESTAMP          | Default CURRENT_TIMESTAMP                                        |

---

### Key Logic & Queries Example

**1. Finding Donors within 15km (PostGIS Example):**
```sql
SELECT
    d.id,
    d.full_name,
    CONCAT(SUBSTRING(d.phone_number, 1, 6), '****') as masked_phone,
    d.blood_group,
    ST_DistanceSphere(d.location_geo, h.location_geo) as distance_meters
FROM donors d
JOIN hospitals h ON h.id = :selected_hospital_id
WHERE d.blood_group = :requested_blood_group
  AND d.is_available = TRUE
  AND d.is_verified = TRUE
  AND ST_DistanceSphere(d.location_geo, h.location_geo) <= 15000 -- 15km
ORDER BY distance_meters ASC;
```

**2. Contact Reveal Request:**
When the patient clicks "Reveal Contact", an API hits the backend, optionally tracking the reveal to prevent scraping, and returns the full `phone_number`.

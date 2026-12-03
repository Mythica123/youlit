-- ==========================================
-- YOULIT DEMONSTRATION DATA
-- All account details and reports are fictional.
-- ==========================================

BEGIN;

INSERT INTO public.accounts (
    id,
    name,
    email,
    trusted_contacts,
    check_in_interval,
    route_preference,
    discreet_mode_enabled
)
VALUES (
    1,
    'Alex Morgan',
    'alex@example.com',
    '[
        {
            "id": "contact-1",
            "name": "Alex",
            "relationship": "Friend",
            "phone": "+12025550123"
        }
    ]'::jsonb,
    5,
    'safety',
    TRUE
)
ON CONFLICT (id) DO NOTHING;


-- Insert fictional community reports.
-- Coordinates are intentionally NULL until actual
-- map integration is completed.

INSERT INTO public.community_reports (
    account_id,
    location_name,
    latitude,
    longitude,
    category,
    description
)
SELECT
    1,
    sample.location_name,
    NULL,
    NULL,
    sample.category,
    sample.description
FROM (
    VALUES
        (
            'Near North Apartments',
            'Poor street lighting',
            '[DEMO] Fictional example of a dimly lit walkway.'
        ),
        (
            'Near Southwest Residential Area',
            'Other safety concern',
            '[DEMO] Fictional example of low pedestrian activity.'
        ),
        (
            'Downtown Amherst',
            'Obstructed walkway',
            '[DEMO] Fictional example of a temporary sidewalk obstruction.'
        )
) AS sample(location_name, category, description)
WHERE NOT EXISTS (
    SELECT 1
    FROM public.community_reports AS existing
    WHERE existing.account_id = 1
      AND existing.location_name = sample.location_name
      AND existing.category = sample.category
      AND existing.description = sample.description
);

COMMIT;
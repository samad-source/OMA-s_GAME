# OMA'S GAME 2.0 — Multi-sport React frontend

This package is a complete React + Vite frontend foundation for OMA'S GAME 2.0.

## Included

- Supabase email/password signup and login
- Email-confirmation-aware signup messaging
- Google OAuth initiation (requires Google provider configuration in Supabase)
- Session persistence and logout
- One-primary-sport onboarding
- Eight sports: Basketball, Football (Soccer), Athletics, Tennis, Volleyball, Flag Football, Boxing and Karate
- Shared authenticated dashboard
- Separate sport-aware assessment areas
- Preserved OG-ST01 basketball assessment: five positions × five attempts
- Assessment history and analytics based on saved Supabase records
- Goals/practice planning page
- Coach & family guidance page and administration/status page
- Opening OMA'S GAME introduction video (autoplay muted, with skip/enter control)
- Local-only practice-video preview (no upload or AI analysis)
- Player profile and primary-sport change
- Responsive desktop/mobile layout

## Requirements

- Node.js 20 or newer (Node 22 is suitable)
- npm
- Supabase project with the database tables and RLS policies described below

## Install and run

1. Extract this ZIP.
2. Open the extracted `omas_game_2_0_frontend` folder in VS Code.
3. In the VS Code terminal run:

   ```powershell
   npm install
   ```

4. Copy `.env.example` to `.env.local` in this extracted project folder (not in the old project folder):

   ```powershell
   Copy-Item .env.example .env.local
   code .env.local
   ```

5. Set your Supabase Project URL and publishable/anon key in `.env.local`:

   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_SUPABASE_URL=https://aazjalemotidouncdtxa.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
   ```

   Do not put a Supabase secret/service-role key in a Vite environment variable.

6. Start the frontend:

   ```powershell
   npm run dev
   ```

7. Open `http://localhost:5173`.

Build check:

```powershell
npm run build
```

## Supabase requirements

The app expects these public tables:

### `sports`
- `id` (text primary key)
- `name` (text)

### `profiles`
- `id` (uuid primary key; references `auth.users.id`)
- `display_name` (text)
- `primary_sport_id` (text; references `sports.id`)
- `updated_at` (timestamp, if included in your schema)

### `sport_profiles`
- `user_id` (uuid)
- `sport_id` (text)
- `position` (text, nullable)
- `experience_level` (text)
- `profile_details` (jsonb)
- `updated_at` (timestamp, if included in your schema)

### `assessments`
The current frontend inserts:
- `user_id`
- `sport_id`
- `assessment_type`
- `results` (jsonb)

If your existing `assessments` table uses a different JSON column name or requires additional non-null columns, update `src/services/data.js` to match the actual schema. The app cannot compensate for an incompatible database schema.

### RLS

Enable RLS on all user-owned tables. Policies must ensure authenticated users can only read/write rows where `user_id = auth.uid()` (or `id = auth.uid()` for profiles). The `sports` catalogue should be readable but not writable by ordinary users.

## Optional schema compatibility SQL

The frontend expects `profiles.updated_at`, `sport_profiles.updated_at`, and the `assessments.assessment_type`, `assessments.results`, and `assessments.created_at` columns. Review `supabase/frontend_compatibility.sql` against your current schema, then run it in Supabase SQL Editor if those columns are missing. This script does not create or replace your RLS policies.

## Supabase Auth settings

- Enable Email provider.
- Set Site URL to `http://localhost:5173` during local development.
- Add `http://localhost:5173/**` to Redirect URLs.
- For Google sign-in, enable Google in Supabase Auth and configure the OAuth credentials and callback URL in the provider setup.
- Email confirmation may require the user to confirm before signing in.

## Important implementation notes

- The frontend uses the Supabase publishable/anon key only. Never expose a secret/service-role key.
- The frontend expects the `sport_profiles` table to support `updated_at`; remove that property from `src/services/data.js` if your schema does not have that column.
- The frontend currently assumes the `assessments` table has `assessment_type` and `results` columns. Verify your actual schema before testing assessment saves.
- If your SQL schema uses a different primary key or constraint for `sport_profiles`, the upsert conflict target may need adjustment.
- The frontend does not include a FastAPI backend. `VITE_API_BASE_URL` is reserved for future API integration.
- The opening introduction video is bundled at `public/assets/oma-intro.mp4`.
- Practice videos selected in the Video workspace are previewed locally only. No practice video is uploaded, stored or processed.
- The assessment values are user-entered practice records, not certified coaching, medical advice or validated AI scores.
- No machine-learning inference or automated technique analysis is implemented.
- Do not deploy for real athlete data until authentication, RLS isolation, data retention, access controls, privacy and age-appropriate consent have been tested.

## Existing project migration

This ZIP is a separate frontend package. It does not overwrite your existing project or deployed `main` branch. Back up your current project before replacing files. To adopt this package on your feature branch, compare the files and copy the new project files into your working directory after verifying your `.env.local` remains local and untracked.

# Moodle Analytics Plugin

Internal OpenSearch Dashboards plugin for loading Moodle analytics data through a
server-side OpenSearch Dashboards route.

## What Has Been Implemented

The plugin currently implements the first Moodle REST integration:

- Standalone OpenSearch Dashboards app: `moodleAnalytics`
- Server route: `GET /api/moodle_analytics/courses`
- Moodle REST function: `core_course_get_courses`
- Dashboard embeddable: `Moodle Analytics Panel`
- Reusable React panel that renders a `Load Moodle Courses` button and displays
  returned courses in an EUI table

The browser never calls Moodle directly. The React UI calls the OpenSearch
Dashboards server route, and the server route calls Moodle using environment
variables.

## Main Files

- `server/routes/index.ts`
  - Reads `MOODLE_BASE_URL` and `MOODLE_TOKEN` from `process.env`
  - Calls Moodle REST API server-side
  - Returns Moodle JSON to the frontend
  - Returns clear `500`/`502` JSON errors for missing configuration or Moodle
    failures
- `public/components/app.tsx`
  - Standalone app UI
  - Reusable `MoodleAnalyticsPanel`
  - Loads `/api/moodle_analytics/courses` through `core.http`
- `public/embeddable/*`
  - Registers a creatable Dashboard panel named `Moodle Analytics Panel`
  - Renders the reusable Moodle panel in compact mode inside Dashboard
- `public/plugin.ts`
  - Registers the standalone app
  - Registers the Dashboard embeddable factory
- `opensearch_dashboards.json`
  - Requires `navigation` and `embeddable`

## Local Moodle Configuration

Do not hardcode the Moodle token in TypeScript source files. Keep it in a local
environment file that is not committed.

Create this file as the user that runs OpenSearch Dashboards:

```bash
cd /opt/osd-dev/OpenSearch-Dashboards

cat > .moodle_analytics.env <<'EOF'
export MOODLE_BASE_URL="https://moodle.cytrust.ouc.ac.cy"
export MOODLE_TOKEN="YOUR_TOKEN_HERE"
EOF

chmod 600 .moodle_analytics.env
```

If this file is used, make sure it is ignored by git.

## Run The Dev Server

Open a terminal as the OpenSearch Dashboards development user, then run:

```bash
cd /opt/osd-dev/OpenSearch-Dashboards

export PATH=/opt/nodejs/current/bin:$PATH
export NODE_OPTIONS="--max_old_space_size=4096"
unset NODE_TLS_REJECT_UNAUTHORIZED

source .moodle_analytics.env

yarn start \
  --config config/opensearch_dashboards.dev.yml \
  --server.basePath=/aom \
  --server.rewriteBasePath=true
```

Important: do not use `NODE_TLS_REJECT_UNAUTHORIZED=0`. OpenSearch Dashboards
dev mode treats that Node warning as fatal in this environment. The Moodle route
uses a local HTTPS agent for the Moodle request instead.

This fixes the dev basePath to `/aom`.

Wait until the logs show both:

```text
basepath proxy server running at http://0.0.0.0:5602/aom
Server running at http://0.0.0.0:5603/aom
```

Open full app URLs such as `/aom/app/home#/` or `/aom/app/moodleAnalytics`.
Opening only `http://localhost:5602/aom` can show a dev proxy `502 Bad Gateway`
before redirecting correctly.

## Test The Server Route

```bash
curl -sS -H "osd-xsrf: true" \
"http://127.0.0.1:5602/aom/api/moodle_analytics/courses" | jq
```

Without `jq`:

```bash
curl -sS -H "osd-xsrf: true" \
"http://127.0.0.1:5602/aom/api/moodle_analytics/courses"
```

Expected result: a JSON array of Moodle courses.

## Open The Standalone App

```text
http://localhost:5602/aom/app/moodleAnalytics
```

Click:

```text
Load Moodle Courses
```

Expected result: the courses table is displayed.

## Add The Dashboard Panel

Open Dashboard:

```text
http://localhost:5602/aom/app/dashboards
```

Then:

```text
Create/Open dashboard -> Add panel -> Create new -> Moodle Analytics Panel
```

Click `Load Moodle Courses` inside the panel.

## Sanity Checks

From the repository root:

```bash
export PATH=/opt/nodejs/current/bin:$PATH
```

```bash
node scripts/build_ts_refs --allow-root
```

```bash
scripts/use_node scripts/eslint src/plugins/moodle_analytics --no-cache --allow-root
```

Both commands should exit with code `0`.

## Known Dev-Mode Notes

- Always open an app path such as `/aom/app/home#/` or
  `/aom/app/moodleAnalytics`.
- Opening only `http://localhost:5602/aom` can show a dev proxy `502 Bad Gateway`
  even when the app paths and API route work.
- The backend server normally listens on `5603`, but browser traffic should go
  through the basePath proxy on `5602`.

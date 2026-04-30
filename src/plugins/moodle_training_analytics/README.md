# Moodle Training Analytics Plugin

Experimental OpenSearch Dashboards plugin for Moodle training analytics.

This plugin is separate from `moodle_analytics`, which remains the simple stable
courses-list baseline.

## Current Feature

The first feature is:

```text
Load Courses -> Select Course -> Load Enrolled Users
```

Server-side Moodle API functions:

- `core_course_get_courses`
- `core_enrol_get_enrolled_users`

Routes:

- `GET /api/moodle_training_analytics/courses`
- `GET /api/moodle_training_analytics/enrolled_users?courseid=<id>`

The browser never calls Moodle directly. Moodle credentials are read from:

- `MOODLE_BASE_URL`
- `MOODLE_TOKEN`

## Run

Use the same `.moodle_analytics.env` file as the baseline Moodle plugin:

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

Open:

```text
http://localhost:5602/aom/app/moodleTrainingAnalytics
```

## Test Routes

Courses:

```bash
curl -sS -H "osd-xsrf: true" \
"http://127.0.0.1:5602/aom/api/moodle_training_analytics/courses" | jq
```

Enrolled users for course `3`:

```bash
curl -sS -H "osd-xsrf: true" \
"http://127.0.0.1:5602/aom/api/moodle_training_analytics/enrolled_users?courseid=3" | jq
```

## Dashboard Panel

Add panel:

```text
Dashboard -> Add panel -> Create new -> Moodle Training Panel
```

## Checks

```bash
node scripts/build_ts_refs --allow-root
```

```bash
scripts/use_node scripts/eslint src/plugins/moodle_training_analytics --no-cache --allow-root
```

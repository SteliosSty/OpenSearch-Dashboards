# Moodle Plugins Dev Log

This file tracks development notes for the Moodle-related OpenSearch Dashboards
plugins. Do not store Moodle tokens or other secrets here.

## 2026-04-30

### Baseline Plugin: `moodle_analytics`

- Implemented a new internal OpenSearch Dashboards plugin at:
  - `src/plugins/moodle_analytics`
- Kept the existing `file_ops_ui` plugin untouched and used it only as a
  reference.
- Added server-side Moodle route:
  - `GET /api/moodle_analytics/courses`
- Moodle REST function used:
  - `core_course_get_courses`
- Confirmed architecture:
  - React UI / Dashboard panel
  - OpenSearch Dashboards server route
  - Moodle REST API
  - JSON response rendered in UI
- Confirmed security rule:
  - Browser does not call Moodle directly
  - Moodle token stays server-side through `MOODLE_TOKEN`
- Added local HTTPS agent for Moodle requests to avoid global
  `NODE_TLS_REJECT_UNAUTHORIZED=0`.
- Added standalone app:
  - `/app/moodleAnalytics`
- Added Dashboard embeddable:
  - `Moodle Analytics Panel`
- Fixed Dashboard panel visibility by setting embeddable factory `isEditable()`
  to `true`.
- Fixed Dashboard panel layout with compact mode.
- Updated `src/plugins/moodle_analytics/README.md` with run/test instructions.

### Runtime Setup

- Moodle runtime configuration is expected from:
  - `MOODLE_BASE_URL`
  - `MOODLE_TOKEN`
- Recommended local env file:
  - `.moodle_analytics.env`
- Do not commit `.moodle_analytics.env`.
- Fixed dev basePath used in docs:
  - `/aom`
- Run command:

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

- Stable app URLs:
  - `http://localhost:5602/aom/app/home#/`
  - `http://localhost:5602/aom/app/moodleAnalytics`
- Avoid opening only:
  - `http://localhost:5602/aom`

### Experimental Plugin: `moodle_training_analytics`

- Created a second plugin so the baseline `moodle_analytics` can remain stable:
  - `src/plugins/moodle_training_analytics`
- Display name:
  - `Moodle Training Analytics`
- Standalone app:
  - `/app/moodleTrainingAnalytics`
- Dashboard embeddable:
  - `Moodle Training Panel`
- First feature implemented:
  - Load courses
  - Select a course
  - Load enrolled users for selected course
  - Render enrolled users in an EUI table
- Added server routes:
  - `GET /api/moodle_training_analytics/courses`
  - `GET /api/moodle_training_analytics/enrolled_users?courseid=<id>`
- Moodle REST functions used:
  - `core_course_get_courses`
  - `core_enrol_get_enrolled_users`
- Added `src/plugins/moodle_training_analytics/README.md`.

### Issues Found And Fixed

- `NODE_TLS_REJECT_UNAUTHORIZED=0` caused OpenSearch Dashboards dev mode to
  terminate because Node warnings are treated as fatal in this environment.
  - Resolution: do not use the global env var; use local Moodle HTTPS agent.
- Opening only the basePath can show a dev proxy `502`.
  - Resolution: open full app path, e.g. `/aom/app/home#/`.
- New `moodle_training_analytics` bundle returned `404` in browser:
  - `/bundles/plugin/moodleTrainingAnalytics/moodleTrainingAnalytics.plugin.js`
  - Cause: new plugin folder ownership prevented optimizer from writing bundle
    artifacts.
  - Resolution: fixed filesystem ownership/permissions and restarted dev server.

### Checks Run

Baseline plugin:

```bash
scripts/use_node scripts/eslint src/plugins/moodle_analytics --no-cache --allow-root
node scripts/build_ts_refs --allow-root
```

Training plugin:

```bash
scripts/use_node scripts/eslint src/plugins/moodle_training_analytics --no-cache --allow-root
node scripts/build_ts_refs --allow-root
```

Both plugins passed the checks above during development.

### Next Possible Steps

- Add summary cards to `moodle_training_analytics`:
  - selected course
  - enrolled users count
  - teachers count
  - students count
  - never accessed count
- Add completion/progress support if Moodle web services allow it.
- Add optional indexing of Moodle snapshots into OpenSearch.

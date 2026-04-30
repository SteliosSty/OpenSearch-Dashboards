import * as http from 'http';
import * as https from 'https';
import { URL } from 'url';

import { schema } from '@osd/config-schema';

import { IRouter } from '../../../../core/server';

const moodleHttpsAgent = new https.Agent({ rejectUnauthorized: false });

async function getJson(urlStr: string): Promise<{ statusCode: number; parsed: any; raw: string }> {
  return await new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const client = u.protocol === 'http:' ? http : https;

    const req = client.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port,
        path: `${u.pathname}${u.search}`,
        method: 'GET',
        agent: u.protocol === 'https:' ? moodleHttpsAgent : undefined,
        headers: { accept: 'application/json' },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (d) => chunks.push(Buffer.isBuffer(d) ? d : Buffer.from(d)));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          try {
            resolve({ statusCode: res.statusCode ?? 0, parsed: raw ? JSON.parse(raw) : null, raw });
          } catch (err) {
            reject(new Error(`Moodle returned invalid JSON: ${(err as Error).message}`));
          }
        });
      }
    );

    req.on('error', reject);
    req.end();
  });
}

function getMoodleConfig() {
  const moodleBaseUrl = process.env.MOODLE_BASE_URL;
  const moodleToken = process.env.MOODLE_TOKEN;

  return { moodleBaseUrl, moodleToken };
}

function buildMoodleUrl(moodleBaseUrl: string, moodleToken: string, wsfunction: string) {
  const moodleUrl = new URL('/webservice/rest/server.php', moodleBaseUrl);
  moodleUrl.searchParams.set('wstoken', moodleToken);
  moodleUrl.searchParams.set('wsfunction', wsfunction);
  moodleUrl.searchParams.set('moodlewsrestformat', 'json');
  return moodleUrl;
}

async function callMoodle(moodleUrl: URL) {
  const moodle = await getJson(moodleUrl.toString());

  if (moodle.statusCode < 200 || moodle.statusCode >= 300) {
    return {
      ok: false,
      statusCode: 502,
      body: {
        message: 'Moodle API returned an HTTP error.',
        statusCode: moodle.statusCode,
        body: moodle.parsed,
      },
    };
  }

  if (moodle.parsed?.exception) {
    return {
      ok: false,
      statusCode: 502,
      body: {
        message: 'Moodle API returned an error.',
        errorcode: moodle.parsed.errorcode,
        exception: moodle.parsed.exception,
        debuginfo: moodle.parsed.debuginfo,
      },
    };
  }

  return { ok: true, body: moodle.parsed };
}

function validateCourseId(value: string): string | void {
  if (!/^[1-9][0-9]*$/.test(value)) {
    return 'courseid must be a positive integer.';
  }
}

export function defineRoutes(router: IRouter) {
  router.get(
    {
      path: '/api/moodle_training_analytics/courses',
      validate: false,
    },
    async (context, request, response) => {
      const { moodleBaseUrl, moodleToken } = getMoodleConfig();

      if (!moodleBaseUrl || !moodleToken) {
        return response.customError({
          statusCode: 500,
          body: {
            message: 'Moodle configuration is missing.',
            missing: {
              MOODLE_BASE_URL: !moodleBaseUrl,
              MOODLE_TOKEN: !moodleToken,
            },
          },
        });
      }

      try {
        const moodleUrl = buildMoodleUrl(moodleBaseUrl, moodleToken, 'core_course_get_courses');
        const moodle = await callMoodle(moodleUrl);

        if (!moodle.ok) {
          return response.customError({
            statusCode: moodle.statusCode,
            body: moodle.body,
          });
        }

        return response.ok({ body: moodle.body });
      } catch (err: any) {
        const error = err?.message ?? String(err);
        return response.customError({
          statusCode: 502,
          body: {
            message: `Failed to call Moodle API: ${error}`,
          },
        });
      }
    }
  );

  router.get(
    {
      path: '/api/moodle_training_analytics/enrolled_users',
      validate: {
        query: schema.object({
          courseid: schema.string({
            minLength: 1,
            validate: validateCourseId,
          }),
        }),
      },
    },
    async (context, request, response) => {
      const { moodleBaseUrl, moodleToken } = getMoodleConfig();
      const { courseid } = request.query as { courseid: string };

      if (!moodleBaseUrl || !moodleToken) {
        return response.customError({
          statusCode: 500,
          body: {
            message: 'Moodle configuration is missing.',
            missing: {
              MOODLE_BASE_URL: !moodleBaseUrl,
              MOODLE_TOKEN: !moodleToken,
            },
          },
        });
      }

      try {
        const moodleUrl = buildMoodleUrl(
          moodleBaseUrl,
          moodleToken,
          'core_enrol_get_enrolled_users'
        );
        moodleUrl.searchParams.set('courseid', courseid);

        const moodle = await callMoodle(moodleUrl);

        if (!moodle.ok) {
          return response.customError({
            statusCode: moodle.statusCode,
            body: moodle.body,
          });
        }

        return response.ok({ body: moodle.body });
      } catch (err: any) {
        const error = err?.message ?? String(err);
        return response.customError({
          statusCode: 502,
          body: {
            message: `Failed to call Moodle API: ${error}`,
          },
        });
      }
    }
  );
}

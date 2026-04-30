import * as http from 'http';
import * as https from 'https';
import { URL } from 'url';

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

export function defineRoutes(router: IRouter) {
  router.get(
    {
      path: '/api/moodle_analytics/example',
      validate: false,
    },
    async (context, request, response) => {
      return response.ok({
        body: {
          time: new Date().toISOString(),
        },
      });
    }
  );

  router.get(
    {
      path: '/api/moodle_analytics/courses',
      validate: false,
    },
    async (context, request, response) => {
      const moodleBaseUrl = process.env.MOODLE_BASE_URL;
      const moodleToken = process.env.MOODLE_TOKEN;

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
        const moodleUrl = new URL('/webservice/rest/server.php', moodleBaseUrl);
        moodleUrl.searchParams.set('wstoken', moodleToken);
        moodleUrl.searchParams.set('wsfunction', 'core_course_get_courses');
        moodleUrl.searchParams.set('moodlewsrestformat', 'json');

        const moodle = await getJson(moodleUrl.toString());

        if (moodle.statusCode < 200 || moodle.statusCode >= 300) {
          return response.customError({
            statusCode: 502,
            body: {
              message: 'Moodle API returned an HTTP error.',
              statusCode: moodle.statusCode,
              body: moodle.parsed,
            },
          });
        }

        if (moodle.parsed?.exception) {
          return response.customError({
            statusCode: 502,
            body: {
              message: 'Moodle API returned an error.',
              errorcode: moodle.parsed.errorcode,
              exception: moodle.parsed.exception,
              debuginfo: moodle.parsed.debuginfo,
            },
          });
        }

        return response.ok({ body: moodle.parsed });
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

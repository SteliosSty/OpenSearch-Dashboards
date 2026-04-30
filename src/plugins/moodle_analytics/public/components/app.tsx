import React, { useMemo, useState } from 'react';
import { I18nProvider } from '@osd/i18n/react';
import { BrowserRouter as Router } from 'react-router-dom';

import {
  EuiButton,
  EuiBasicTable,
  EuiCallOut,
  EuiCodeBlock,
  EuiPage,
  EuiPageBody,
  EuiPageContent,
  EuiPageContentBody,
  EuiPageContentHeader,
  EuiPageHeader,
  EuiSpacer,
  EuiTitle,
  EuiText,
} from '@elastic/eui';

import { CoreStart } from '../../../../core/public';
import { NavigationPublicPluginStart } from '../../../navigation/public';

import { PLUGIN_ID } from '../../common';

interface MoodleCourse {
  id?: number;
  fullname?: string;
  shortname?: string;
  categoryid?: number;
  [key: string]: any;
}

interface MoodleAnalyticsAppDeps {
  basename: string;
  notifications: CoreStart['notifications'];
  http: CoreStart['http'];
  navigation: NavigationPublicPluginStart;
}

interface MoodleAnalyticsPanelProps {
  notifications: CoreStart['notifications'];
  http: CoreStart['http'];
  compact?: boolean;
}

function getErrorMessage(e: any) {
  return e?.body?.message || e?.message || 'Request failed';
}

export const MoodleAnalyticsPanel: React.FC<MoodleAnalyticsPanelProps> = ({
  notifications,
  http,
  compact = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState<MoodleCourse[] | null>(null);
  const [rawResponse, setRawResponse] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const columns = useMemo(
    () => [
      {
        field: 'id',
        name: 'ID',
        width: '80px',
      },
      {
        field: 'fullname',
        name: 'Full name',
      },
      {
        field: 'shortname',
        name: 'Short name',
      },
      {
        field: 'categoryid',
        name: 'Category ID',
        width: '120px',
      },
    ],
    []
  );

  const loadCourses = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await http.get('/api/moodle_analytics/courses');
      setRawResponse(res);
      setCourses(Array.isArray(res) ? res : null);
      notifications.toasts.addSuccess('Moodle courses loaded');
    } catch (e: any) {
      const msg = getErrorMessage(e);
      setError(msg);
      notifications.toasts.addDanger(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%', padding: compact ? 4 : 0 }}>
      {!compact ? (
        <>
          <EuiText size="s">
            <p>
              Press the button to call the OpenSearch Dashboards server route. The server reads the
              Moodle environment variables, calls Moodle REST API function{' '}
              <code>core_course_get_courses</code>, and returns the JSON response.
            </p>
          </EuiText>

          <EuiSpacer size="m" />
        </>
      ) : null}

      <EuiButton
        type="primary"
        size="s"
        onClick={loadCourses}
        isLoading={loading}
        data-test-subj="moodleAnalyticsLoadCoursesButton"
      >
        Load Moodle Courses
      </EuiButton>

      {error ? (
        <>
          <EuiSpacer size="m" />
          <EuiCallOut title="Unable to load Moodle courses" color="danger" iconType="alert">
            <p>{error}</p>
          </EuiCallOut>
        </>
      ) : null}

      {courses ? (
        <>
          <EuiSpacer size="m" />
          <EuiBasicTable items={courses} columns={columns} />
        </>
      ) : rawResponse !== null ? (
        <>
          <EuiSpacer size="m" />
          <EuiCodeBlock language="json" isCopyable paddingSize="s" overflowHeight={360}>
            {JSON.stringify(rawResponse, null, 2)}
          </EuiCodeBlock>
        </>
      ) : null}
    </div>
  );
};

export const MoodleAnalyticsApp = ({
  basename,
  notifications,
  http,
  navigation,
}: MoodleAnalyticsAppDeps) => {
  return (
    <Router basename={basename}>
      <I18nProvider>
        <>
          <navigation.ui.TopNavMenu
            appName={PLUGIN_ID}
            showSearchBar={true}
            useDefaultBehaviors={true}
          />
          <EuiPage restrictWidth="1000px">
            <EuiPageBody component="main">
              <EuiPageHeader>
                <EuiTitle size="l">
                  <h1>Moodle Analytics</h1>
                </EuiTitle>
              </EuiPageHeader>
              <EuiPageContent>
                <EuiPageContentHeader>
                  <EuiTitle size="s">
                    <h2>Courses</h2>
                  </EuiTitle>
                </EuiPageContentHeader>
                <EuiPageContentBody>
                  <MoodleAnalyticsPanel notifications={notifications} http={http} />
                </EuiPageContentBody>
              </EuiPageContent>
            </EuiPageBody>
          </EuiPage>
        </>
      </I18nProvider>
    </Router>
  );
};

import React, { useMemo, useState } from 'react';
import { I18nProvider } from '@osd/i18n/react';
import { BrowserRouter as Router } from 'react-router-dom';

import {
  EuiBasicTable,
  EuiButton,
  EuiCallOut,
  EuiFlexGroup,
  EuiFlexItem,
  EuiPage,
  EuiPageBody,
  EuiPageContent,
  EuiPageContentBody,
  EuiPageContentHeader,
  EuiPageHeader,
  EuiSelect,
  EuiSpacer,
  EuiText,
  EuiTitle,
} from '@elastic/eui';

import { CoreStart } from '../../../../core/public';
import { NavigationPublicPluginStart } from '../../../navigation/public';

import { PLUGIN_ID } from '../../common';

interface MoodleCourse {
  id: number;
  fullname?: string;
  shortname?: string;
}

interface MoodleRole {
  shortname?: string;
  name?: string;
}

interface MoodleUser {
  id?: number;
  fullname?: string;
  username?: string;
  email?: string;
  lastaccess?: number;
  roles?: MoodleRole[];
}

interface MoodleTrainingAnalyticsAppDeps {
  basename: string;
  notifications: CoreStart['notifications'];
  http: CoreStart['http'];
  navigation: NavigationPublicPluginStart;
}

interface MoodleTrainingPanelProps {
  notifications: CoreStart['notifications'];
  http: CoreStart['http'];
  compact?: boolean;
}

function getErrorMessage(e: any) {
  return e?.body?.message || e?.message || 'Request failed';
}

function formatLastAccess(value?: number) {
  if (!value) return 'Never';
  return new Date(value * 1000).toLocaleString();
}

function formatRoles(roles?: MoodleRole[]) {
  if (!roles?.length) return '-';
  return roles
    .map((role) => role.shortname || role.name)
    .filter(Boolean)
    .join(', ');
}

export const MoodleTrainingPanel: React.FC<MoodleTrainingPanelProps> = ({
  notifications,
  http,
  compact = false,
}) => {
  const [courses, setCourses] = useState<MoodleCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [users, setUsers] = useState<MoodleUser[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const courseOptions = useMemo(
    () => [
      { value: '', text: courses.length ? 'Select a course' : 'Load courses first' },
      ...courses.map((course) => ({
        value: String(course.id),
        text: `${course.fullname || course.shortname || `Course ${course.id}`} (${course.id})`,
      })),
    ],
    [courses]
  );

  const userColumns = useMemo(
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
        field: 'username',
        name: 'Username',
      },
      {
        field: 'email',
        name: 'Email',
      },
      {
        name: 'Roles',
        render: (user: MoodleUser) => formatRoles(user.roles),
      },
      {
        name: 'Last access',
        render: (user: MoodleUser) => formatLastAccess(user.lastaccess),
      },
    ],
    []
  );

  const loadCourses = async () => {
    setLoadingCourses(true);
    setError(null);

    try {
      const res = await http.get('/api/moodle_training_analytics/courses');
      const nextCourses = Array.isArray(res) ? res : [];
      setCourses(nextCourses);
      setSelectedCourseId(nextCourses[0]?.id ? String(nextCourses[0].id) : '');
      setUsers([]);
      notifications.toasts.addSuccess('Moodle courses loaded');
    } catch (e: any) {
      const msg = getErrorMessage(e);
      setError(msg);
      notifications.toasts.addDanger(msg);
    } finally {
      setLoadingCourses(false);
    }
  };

  const loadUsers = async () => {
    if (!selectedCourseId) {
      const msg = 'Select a course first.';
      setError(msg);
      notifications.toasts.addDanger(msg);
      return;
    }

    setLoadingUsers(true);
    setError(null);

    try {
      const res = await http.get('/api/moodle_training_analytics/enrolled_users', {
        query: { courseid: selectedCourseId },
      });
      setUsers(Array.isArray(res) ? res : []);
      notifications.toasts.addSuccess('Enrolled users loaded');
    } catch (e: any) {
      const msg = getErrorMessage(e);
      setError(msg);
      notifications.toasts.addDanger(msg);
    } finally {
      setLoadingUsers(false);
    }
  };

  return (
    <div style={{ width: '100%', padding: compact ? 4 : 0 }}>
      {!compact ? (
        <>
          <EuiText size="s">
            <p>
              Load Moodle courses, select one course, and fetch enrolled users through the
              OpenSearch Dashboards server route. Moodle credentials stay server-side.
            </p>
          </EuiText>

          <EuiSpacer size="m" />
        </>
      ) : null}

      <EuiFlexGroup gutterSize="s" alignItems="center" responsive={false} wrap>
        <EuiFlexItem grow={false}>
          <EuiButton
            type="primary"
            size="s"
            onClick={loadCourses}
            isLoading={loadingCourses}
            data-test-subj="moodleTrainingAnalyticsLoadCoursesButton"
          >
            Load Courses
          </EuiButton>
        </EuiFlexItem>

        <EuiFlexItem grow={true}>
          <EuiSelect
            compressed
            options={courseOptions}
            value={selectedCourseId}
            onChange={(e) => {
              setSelectedCourseId(e.target.value);
              setUsers([]);
            }}
            disabled={!courses.length || loadingCourses || loadingUsers}
            data-test-subj="moodleTrainingAnalyticsCourseSelect"
          />
        </EuiFlexItem>

        <EuiFlexItem grow={false}>
          <EuiButton
            size="s"
            onClick={loadUsers}
            isLoading={loadingUsers}
            isDisabled={!selectedCourseId || loadingCourses || loadingUsers}
            data-test-subj="moodleTrainingAnalyticsLoadUsersButton"
          >
            Load Enrolled Users
          </EuiButton>
        </EuiFlexItem>
      </EuiFlexGroup>

      {error ? (
        <>
          <EuiSpacer size="m" />
          <EuiCallOut title="Unable to load Moodle training data" color="danger" iconType="alert">
            <p>{error}</p>
          </EuiCallOut>
        </>
      ) : null}

      {users.length ? (
        <>
          <EuiSpacer size="m" />
          <EuiBasicTable items={users} columns={userColumns} />
        </>
      ) : null}
    </div>
  );
};

export const MoodleTrainingAnalyticsApp = ({
  basename,
  notifications,
  http,
  navigation,
}: MoodleTrainingAnalyticsAppDeps) => {
  return (
    <Router basename={basename}>
      <I18nProvider>
        <>
          <navigation.ui.TopNavMenu
            appName={PLUGIN_ID}
            showSearchBar={true}
            useDefaultBehaviors={true}
          />
          <EuiPage restrictWidth="1200px">
            <EuiPageBody component="main">
              <EuiPageHeader>
                <EuiTitle size="l">
                  <h1>Moodle Training Analytics</h1>
                </EuiTitle>
              </EuiPageHeader>
              <EuiPageContent>
                <EuiPageContentHeader>
                  <EuiTitle size="s">
                    <h2>Course Enrollments</h2>
                  </EuiTitle>
                </EuiPageContentHeader>
                <EuiPageContentBody>
                  <MoodleTrainingPanel notifications={notifications} http={http} />
                </EuiPageContentBody>
              </EuiPageContent>
            </EuiPageBody>
          </EuiPage>
        </>
      </I18nProvider>
    </Router>
  );
};

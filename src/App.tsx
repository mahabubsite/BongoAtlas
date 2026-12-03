/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

// Route-level code splitting for fast initial bundle & Core Web Vitals
const DivisionsPage = lazy(() => import('./pages/GeographyPages').then((m) => ({ default: m.DivisionsPage })));
const DivisionDetailPage = lazy(() => import('./pages/GeographyPages').then((m) => ({ default: m.DivisionDetailPage })));
const DistrictsPage = lazy(() => import('./pages/GeographyPages').then((m) => ({ default: m.DistrictsPage })));
const DistrictDetailPage = lazy(() => import('./pages/GeographyPages').then((m) => ({ default: m.DistrictDetailPage })));
const LocalUnitsPage = lazy(() => import('./pages/GeographyPages').then((m) => ({ default: m.LocalUnitsPage })));
const LocalUnitDetailPage = lazy(() => import('./pages/GeographyPages').then((m) => ({ default: m.LocalUnitDetailPage })));

const PlacesDirectoryPage = lazy(() => import('./pages/PlacesPages').then((m) => ({ default: m.PlacesDirectoryPage })));
const PlaceDetailPage = lazy(() => import('./pages/PlacesPages').then((m) => ({ default: m.PlaceDetailPage })));

const TimelinePage = lazy(() => import('./pages/TimelineAndArchivePages').then((m) => ({ default: m.TimelinePage })));
const PersonalitiesPage = lazy(() => import('./pages/TimelineAndArchivePages').then((m) => ({ default: m.PersonalitiesPage })));
const PersonalityDetailPage = lazy(() => import('./pages/TimelineAndArchivePages').then((m) => ({ default: m.PersonalityDetailPage })));
const MapExplorerPage = lazy(() => import('./pages/TimelineAndArchivePages').then((m) => ({ default: m.MapExplorerPage })));
const ArchiveLibraryPage = lazy(() => import('./pages/TimelineAndArchivePages').then((m) => ({ default: m.ArchiveLibraryPage })));
const ArticleDetailPage = lazy(() => import('./pages/TimelineAndArchivePages').then((m) => ({ default: m.ArticleDetailPage })));

const SearchPage = lazy(() => import('./pages/SearchAndAssistantPages').then((m) => ({ default: m.SearchPage })));
const AiAssistantPage = lazy(() => import('./pages/SearchAndAssistantPages').then((m) => ({ default: m.AiAssistantPage })));
const ContributePage = lazy(() => import('./pages/SearchAndAssistantPages').then((m) => ({ default: m.ContributePage })));
const UserProfilePage = lazy(() => import('./pages/SearchAndAssistantPages').then((m) => ({ default: m.UserProfilePage })));
const AboutPage = lazy(() => import('./pages/SearchAndAssistantPages').then((m) => ({ default: m.AboutPage })));
const LegalPage = lazy(() => import('./pages/SearchAndAssistantPages').then((m) => ({ default: m.LegalPage })));

const QuizHubPage = lazy(() => import('./pages/QuizPages').then((m) => ({ default: m.QuizHubPage })));
const TravelHubPage = lazy(() => import('./pages/TravelPages').then((m) => ({ default: m.TravelHubPage })));
const TripPlannerPage = lazy(() => import('./pages/TravelPages').then((m) => ({ default: m.TripPlannerPage })));
const ForeignVisitorGuidePage = lazy(() => import('./pages/TravelPages').then((m) => ({ default: m.ForeignVisitorGuidePage })));

const MasterDirectoryPage = lazy(() => import('./pages/BongoAtlasDirectoryPages').then((m) => ({ default: m.MasterDirectoryPage })));
const CultureAndNaturePage = lazy(() => import('./pages/BongoAtlasDirectoryPages').then((m) => ({ default: m.CultureAndNaturePage })));

const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));

const RouteFallback: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6 animate-pulse">
    <div className="h-8 w-64 rounded-lg bg-stone-200 dark:bg-stone-800" />
    <div className="h-64 rounded-2xl bg-stone-200 dark:bg-stone-800" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="h-32 rounded-xl bg-stone-200 dark:bg-stone-800" />
      <div className="h-32 rounded-xl bg-stone-200 dark:bg-stone-800" />
      <div className="h-32 rounded-xl bg-stone-200 dark:bg-stone-800" />
    </div>
  </div>
);

const RouteView: React.FC = () => {
  const { routePath, isAdminRoute } = useApp();

  // Silently preload major route JS chunks during browser idle time so clicks open instantaneously
  useEffect(() => {
    const preload = () => {
      void import('./pages/PlacesPages');
      void import('./pages/GeographyPages');
      void import('./pages/TimelineAndArchivePages');
      void import('./pages/BongoAtlasDirectoryPages');
      void import('./pages/TravelPages');
      void import('./pages/QuizPages');
    };
    const timer = window.setTimeout(preload, 600);
    return () => window.clearTimeout(timer);
  }, []);

  if (isAdminRoute) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <AdminDashboard />
      </Suspense>
    );
  }

  const cleanPath = routePath.split('?')[0].replace(/\/+$/, '') || '/';
  const parts = cleanPath.split('/').filter(Boolean);

  let content: React.ReactNode = <HomePage />;

  if (cleanPath === '/' || cleanPath === '/bangladesh') {
    content = <HomePage />;
  } else if (cleanPath === '/divisions') {
    content = <DivisionsPage />;
  } else if (parts[0] === 'divisions' && parts[1]) {
    content = <DivisionDetailPage slug={parts[1]} />;
  } else if (cleanPath === '/districts') {
    content = <DistrictsPage />;
  } else if (parts[0] === 'districts' && parts[1]) {
    content = <DistrictDetailPage slug={parts[1]} />;
  } else if (cleanPath === '/local-units' || cleanPath === '/upazilas' || cleanPath === '/villages') {
    content = <LocalUnitsPage />;
  } else if ((parts[0] === 'local-units' || parts[0] === 'upazilas' || parts[0] === 'villages') && parts[1]) {
    content = <LocalUnitDetailPage slug={parts[1]} />;
  } else if (cleanPath === '/places') {
    content = <PlacesDirectoryPage />;
  } else if (parts[0] === 'places' && parts[1]) {
    content = <PlaceDetailPage slug={parts[1]} />;
  } else if (cleanPath === '/quiz') {
    content = <QuizHubPage />;
  } else if (parts[0] === 'quiz' && parts[1]) {
    content = <QuizHubPage initialCategorySlug={parts[1]} />;
  } else if (cleanPath === '/travel' || cleanPath === '/travel-guides/bangladesh') {
    content = <TravelHubPage />;
  } else if (cleanPath === '/travel/planner') {
    content = <TripPlannerPage />;
  } else if (parts[0] === 'travel' && parts[1] === 'itinerary' && parts[2]) {
    content = <TripPlannerPage shareCode={parts[2]} />;
  } else if (cleanPath === '/travel/foreign-visitors') {
    content = <ForeignVisitorGuidePage />;
  } else if (cleanPath === '/history' || parts[0] === 'history') {
    content = <TimelinePage />;
  } else if (cleanPath === '/personalities') {
    content = <PersonalitiesPage />;
  } else if (parts[0] === 'personalities' && parts[1]) {
    content = <PersonalityDetailPage slug={parts[1]} />;
  } else if (cleanPath === '/map') {
    content = <MapExplorerPage />;
  } else if (cleanPath === '/archive' || cleanPath === '/articles') {
    content = <ArchiveLibraryPage />;
  } else if (parts[0] === 'articles' && parts[1]) {
    content = <ArticleDetailPage slug={parts[1]} />;
  } else if (cleanPath === '/search') {
    content = <SearchPage />;
  } else if (cleanPath === '/assistant') {
    content = <AiAssistantPage />;
  } else if (cleanPath === '/contribute') {
    content = <ContributePage />;
  } else if (cleanPath === '/profile') {
    content = <UserProfilePage />;
  } else if (cleanPath === '/directory' || cleanPath === '/master-directory') {
    content = <MasterDirectoryPage />;
  } else if (cleanPath === '/culture' || cleanPath === '/culture-and-nature') {
    content = <CultureAndNaturePage />;
  } else if (cleanPath === '/about') {
    content = <AboutPage />;
  } else if (cleanPath === '/legal') {
    content = <LegalPage />;
  }

  return (
    <Layout>
      <Suspense fallback={<RouteFallback />}>{content}</Suspense>
    </Layout>
  );
};

export default function App() {
  return (
    <AppProvider>
      <RouteView />
    </AppProvider>
  );
}

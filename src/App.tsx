import { AppLayout } from "./components/AppLayout";
import { LoadingState } from "./components/ui/Status";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DataProvider } from "./context/DataContext";
import { useHashRoute } from "./lib/navigation";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { BrewLogDetailPage, BrewLogFormPage, BrewLogsPage } from "./pages/BrewLogsPage";
import { CoffeeBagDetailPage, CoffeeBagFormPage, CoffeeBagsPage, RoasterCoffeesPage } from "./pages/CoffeeBagsPage";
import { CommunityPage } from "./pages/CommunityPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DiscoverPage } from "./pages/DiscoverPage";
import { EquipmentDetailPage, EquipmentFormPage, EquipmentPage } from "./pages/EquipmentPage";
import { SignInPage } from "./pages/AuthPage";

function routeToPage(route: string) {
  if (route === "/" || route === "/dashboard") return <DashboardPage />;
  if (route === "/brew-logs") return <BrewLogsPage />;
  if (route === "/brew-logs/new") return <BrewLogFormPage />;
  const brewLogEdit = route.match(/^\/brew-logs\/([^/]+)\/edit$/);
  if (brewLogEdit) return <BrewLogFormPage id={brewLogEdit[1]} />;
  const brewLogDetail = route.match(/^\/brew-logs\/([^/]+)$/);
  if (brewLogDetail) return <BrewLogDetailPage id={brewLogDetail[1]} />;

  if (route === "/coffee-bags") return <CoffeeBagsPage />;
  if (route === "/coffee-bags/new") return <CoffeeBagFormPage />;
  const coffeeBagEdit = route.match(/^\/coffee-bags\/([^/]+)\/edit$/);
  if (coffeeBagEdit) return <CoffeeBagFormPage id={coffeeBagEdit[1]} />;
  const coffeeBagDetail = route.match(/^\/coffee-bags\/([^/]+)$/);
  if (coffeeBagDetail) return <CoffeeBagDetailPage id={coffeeBagDetail[1]} />;

  const roasterDetail = route.match(/^\/roasters\/([^/]+)$/);
  if (roasterDetail) return <RoasterCoffeesPage roasterId={roasterDetail[1]} />;

  if (route === "/equipment") return <EquipmentPage />;
  if (route === "/equipment/new") return <EquipmentFormPage />;
  const equipmentEdit = route.match(/^\/equipment\/([^/]+)\/edit$/);
  if (equipmentEdit) return <EquipmentFormPage id={equipmentEdit[1]} />;
  const equipmentDetail = route.match(/^\/equipment\/([^/]+)$/);
  if (equipmentDetail) return <EquipmentDetailPage id={equipmentDetail[1]} />;

  if (route === "/discover") return <DiscoverPage />;
  if (route === "/analytics") return <AnalyticsPage />;
  if (route === "/community") return <CommunityPage />;
  return <DashboardPage />;
}

function AuthedApp() {
  const { user, loading } = useAuth();
  const route = useHashRoute();

  if (loading) {
    return (
      <main className="app-surface grid min-h-svh place-items-center p-4">
        <LoadingState label="Checking session" />
      </main>
    );
  }

  if (!user) return <SignInPage />;

  return (
    <DataProvider>
      <AppLayout route={route}>{routeToPage(route)}</AppLayout>
    </DataProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthedApp />
    </AuthProvider>
  );
}

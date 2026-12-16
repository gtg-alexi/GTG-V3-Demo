import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import GardenForm from "@/pages/garden-form";
import GardenResults from "@/pages/garden-results";
import DemoPreview from "@/pages/demo-preview";
import DemoPlan from "@/pages/demo-plan";
import DemoApp from "@/pages/demo-app";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/plan" component={GardenForm} />
      <Route path="/results" component={GardenResults} />
      <Route path="/demo/preview" component={DemoPreview} />
      <Route path="/demo/plan" component={DemoPlan} />
      <Route path="/demo/app" component={DemoApp} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

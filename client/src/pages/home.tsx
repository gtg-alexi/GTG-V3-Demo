import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sprout, MapPin, Calendar, ShoppingCart, Droplets, Bug, Flower2 } from "lucide-react";
import gtgLogo from "@assets/GTG_Text_Logo_transparent.png";
import gtgRunner from "@assets/GTG_website_runner_1771974265276.png";
import leafIcon from "@assets/leafgt1_1771974265276.png";
import leafIconGreen from "@assets/leafgt2_1771974265277.png";
import { startSampleDemo } from "@/demo/store";

export default function Home() {
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Location-Aware Plans",
      description: "Get recommendations tailored to your region, climate zone, and local frost dates.",
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      title: "Seasonal Planting Guide",
      description: "Know exactly what to plant and when with a personalized 12-month calendar.",
    },
    {
      icon: <ShoppingCart className="w-6 h-6" />,
      title: "Complete Shopping List",
      description: "Receive a budget-friendly materials list with cost estimates and priority rankings.",
    },
    {
      icon: <Droplets className="w-6 h-6" />,
      title: "Care & Watering Schedules",
      description: "Never over or under-water again. Get precise schedules for every plant in your garden.",
    },
    {
      icon: <Flower2 className="w-6 h-6" />,
      title: "Pollinator Support",
      description: "Discover regional plants that attract bees, butterflies, and beneficial insects.",
    },
    {
      icon: <Bug className="w-6 h-6" />,
      title: "Natural Pest Deterrents",
      description: "Use companion planting strategies to naturally protect your crops.",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="w-full px-6 py-4 flex items-center justify-between border-b border-border bg-card">
        <img
          src={leafIconGreen}
          alt="Green Thumb Gardening"
          className="h-10 object-contain"
          data-testid="img-logo-header"
        />
        <Button
          onClick={() => setLocation("/plan")}
          data-testid="button-get-started-header"
        >
          Get Your Garden Plan
        </Button>
      </header>

      <section className="relative flex flex-col items-center justify-center text-center px-6 py-[100px] w-full bg-card">
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="w-fit max-w-full mx-auto">
            <div className="mb-6">
              <img
                src={gtgLogo}
                alt="Green Thumb Gardening"
                className="w-0 min-w-full h-auto object-contain mx-auto"
                data-testid="img-logo-hero"
              />
            </div>

            <h1
              className="text-5xl md:text-6xl font-bold mb-6 leading-tight"
              style={{ fontFamily: "Candara, Georgia, serif", color: "hsl(var(--foreground))" }}
              data-testid="text-hero-headline"
            >
              Grow Your Perfect{" "}
              <span style={{ color: "hsl(var(--primary))" }}>Garden</span>
            </h1>
          </div>

          <p
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed"
            data-testid="text-hero-subheadline"
          >
            Tell us about your space, budget, and preferences, and our AI assistant will create a
            personalized gardening plan complete with planting guides, shopping lists, and care schedules.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => setLocation("/plan")}
              className="text-base px-8 flex-1"
              data-testid="button-get-started-hero"
            >
              <Sprout className="w-5 h-5 mr-2" />
              Build My Garden Plan
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                startSampleDemo();
                setLocation("/demo/preview");
              }}
              className="text-base px-8 flex-1"
              data-testid="button-skip-to-sample"
            >
              Skip to a Sample Plan
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Answer six quick questions for a plan made for you, or jump straight to Sarah&apos;s sample garden in Providence, RI.{" "}
            <button
              type="button"
              className="underline underline-offset-2"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
              data-testid="button-learn-more"
            >
              How it works
            </button>
          </p>
        </div>
      </section>

      <section id="features" className="w-full px-6 py-20" style={{ backgroundColor: "rgba(48,79,65,0.85)" }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ fontFamily: "Candara, Georgia, serif", color: "#eef3e4" }}
              data-testid="text-features-headline"
            >
              Everything You Need to Grow
            </h2>
            <p className="text-lg max-w-xl mx-auto" style={{ color: "rgba(238,243,228,0.7)" }}>
              From seed to harvest, your AI garden advisor has you covered at every step.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="rounded-lg p-3.5 sm:p-6 hover-elevate"
                style={{ backgroundColor: "rgba(255,255,255,0.07)", border: "1px solid rgba(238,243,228,0.12)" }}
                data-testid={`card-feature-${i}`}
              >
                <div
                  className="w-9 h-9 sm:w-12 sm:h-12 rounded-md flex items-center justify-center mb-3 sm:mb-4 [&>svg]:w-4 [&>svg]:h-4 sm:[&>svg]:w-6 sm:[&>svg]:h-6"
                  style={{ backgroundColor: "rgba(186,216,158,0.2)", color: "#bad89e" }}
                >
                  {feature.icon}
                </div>
                <h3
                  className="font-semibold text-sm sm:text-base mb-1.5 sm:mb-2 leading-snug"
                  style={{ fontFamily: "Candara, Georgia, serif", color: "#eef3e4" }}
                >
                  {feature.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "rgba(238,243,228,0.65)" }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-card border-y border-border px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2
            className="text-3xl md:text-4xl font-bold mb-6"
            style={{ fontFamily: "Candara, Georgia, serif" }}
          >
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
            {[
              { num: "01", title: "Share Your Details", desc: "Tell us your location, available space, budget, and what you'd like to grow." },
              { num: "02", title: "AI Builds Your Plan", desc: "Claude AI analyzes your inputs and generates a fully customized garden plan in seconds." },
              { num: "03", title: "Start Growing", desc: "Follow your personalized planting calendar, shopping list, and care schedule." },
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center" data-testid={`card-step-${i}`}>
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold mb-4 text-primary-foreground"
                  style={{ background: "hsl(var(--primary))", fontFamily: "Candara, Georgia, serif" }}
                >
                  {step.num}
                </div>
                <h3 className="font-semibold text-base mb-2" style={{ fontFamily: "Candara, Georgia, serif" }}>
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto">
          <img src={leafIcon} alt="Leaf" className="w-16 h-20 object-contain mx-auto mb-6 opacity-60" />
          <h2
            className="text-3xl md:text-4xl font-bold mb-4"
            style={{ fontFamily: "Candara, Georgia, serif" }}
          >
            Ready to grow something amazing?
          </h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Join gardeners who are growing smarter with personalized AI guidance.
          </p>
          <Button
            size="lg"
            onClick={() => setLocation("/plan")}
            className="text-base px-10"
            data-testid="button-get-started-bottom"
          >
            <Sprout className="w-5 h-5 mr-2" />
            Get My Free Garden Plan
          </Button>
        </div>
      </section>

      <div className="w-full overflow-hidden bg-transparent">
        <img
          src={gtgRunner}
          alt="Garden silhouette"
          className="w-full object-cover opacity-60"
          style={{ maxHeight: "80px" }}
          data-testid="img-garden-runner"
        />
      </div>

      <footer className="border-t border-border bg-card px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <img src={gtgLogo} alt="Green Thumb Gardening" className="h-8 object-contain" />
          <p className="text-sm text-muted-foreground">
            © 2026 Green Thumb Gardening. Powered by Claude AI.
          </p>
        </div>
      </footer>
    </div>
  );
}

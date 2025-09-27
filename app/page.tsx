import Link from "next/link"
import { requireUser } from "@/lib/auth"
import { redirect } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import DonorApplyForm from "@/components/donor-apply-form"

function Hero() {
  return (
    <section className="flex flex-col items-start gap-5 py-10 md:py-16">
      {/* <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
        Trusted, transparent sponsorship
      </span> */}
      <h1 className="text-balance text-4xl font-semibold leading-tight md:text-6xl">
        Sponsor an orphan in Gaza with dignity and clarity
      </h1>
      <p className="text-pretty text-muted-foreground md:text-lg">
        Pakistani families can virtually adopt a child in Gaza with a monthly pledge of PKR 30,000 or more. Maintain
        direct contact with the child’s guardian via WhatsApp video calls to ensure full transparency.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href="#apply">Apply to Sponsor</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="#how-it-works">How it works</Link>
        </Button>
      </div>
      <div className="mt-6 grid w-full grid-cols-1 gap-4 md:grid-cols-3">
        <img
          src="/gaza-community-support-scene.png"
          alt="Community support scene in Gaza"
          className="h-44 w-full rounded-lg object-cover md:h-56"
        />
        <img
          src="/child-and-mother.png"
          alt="Guardian and child at home"
          className="h-44 w-full rounded-lg object-cover md:h-56"
        />
        <img
          src="/whatsapp-video-call-illustration.jpg"
          alt="WhatsApp video call verification"
          className="h-44 w-full rounded-lg object-cover md:h-56"
        />
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="space-y-6 py-10">
      <h2 className="text-2xl font-semibold md:text-3xl">How it works</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">1) Submit your application</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Provide your details, pledge amount (min PKR 30,000), and preferences. Our team reviews each application to
            ensure a safe, supportive match.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">2) Admin approval & matching</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            After approval, you&apos;re linked with a specific child in Gaza. You’ll receive guardian details and simple
            guidance for your first call.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">3) WhatsApp video verification</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Speak with the child and their guardian via WhatsApp video. This ensures transparency, safeguards dignity,
            and confirms the child is in Gaza.
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

function Transparency() {
  return (
    <section className="space-y-4 rounded-xl bg-secondary p-6">
      <h2 className="text-2xl font-semibold md:text-3xl">Transparency at every step</h2>
      <ul className="grid list-disc gap-2 pl-5 text-sm text-muted-foreground md:grid-cols-2">
        <li>Direct WhatsApp video calls with the guardian (usually the mother) and the child.</li>
        <li>Minimum monthly pledge of PKR 30,000; you can contribute more if you wish.</li>
        <li>Clear, respectful communication guidelines to protect families and donors.</li>
        <li>Receipts and updates shared regularly via your preferred channel.</li>
      </ul>
    </section>
  )
}

function FAQ() {
  return (
    <section className="space-y-6 py-10">
      <h2 className="text-2xl font-semibold md:text-3xl">Questions we often hear</h2>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger>How do WhatsApp video calls work?</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            After approval, you receive the guardian&apos;s number and call window. Calls are arranged at mutually
            convenient times, with guidance to ensure privacy and safety for all.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>Can I contribute more than PKR 30,000?</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Yes. The minimum monthly pledge is PKR 30,000, but donors are welcome to pledge more to support education,
            healthcare, and essentials as needs arise.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
          <AccordionTrigger>When will I be matched with a child?</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Our admins review applications in the order they’re received. Once approved, matching typically takes a few
            days depending on current needs and family preferences.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  )
}

export default async function HomePage() {
  const user = await requireUser()
  if (user?.role === "admin") redirect("/admin")
  if (user?.role === "donor") redirect("/donor")

  return (
    <div className="space-y-10">
      <Hero />
      <HowItWorks />
      <Transparency />
      <section id="apply" className="space-y-6 py-6">
        <h2 className="text-2xl font-semibold md:text-3xl">Apply to sponsor</h2>
        <p className="text-muted-foreground">
          Fill out the form below. Our admin team will review your application and, upon approval, link you with a child
          in Gaza and share next steps for your first WhatsApp video call.
        </p>
        <DonorApplyForm />
      </section>
      <FAQ />
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Already a donor?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground text-sm">Log in to upload receipts and view your sponsorship details.</p>
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

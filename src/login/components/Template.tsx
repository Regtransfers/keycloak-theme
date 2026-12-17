import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";

const APP_NAME = "Regtransfers";
const LOGO_URL = "https://images.regtransfers.co.uk/websiteimages/branding/logo-regtransfers@2x.png";
const SITE_URL = "https://www.regtransfers.co.uk";
const TELEPHONE = "01582 967777";
const TELEPHONE_HREF = "tel:01582967777";
const OPENING_HOURS = "9am-9pm, 7 days a week";

type Props = {
    kcContext: KcContext & {
        pageId: string;
        url: { loginAction: string };
        message?: { type: "success" | "warning" | "error" | "info"; summary: string };
        isAppInitiatedAction?: boolean;
        auth?: { showUsername?: boolean; showResetCredentials?: boolean; attemptedUsername?: string; showTryAnotherWayLink?: boolean };
    };
    i18n: I18n;
    headerNode: ReactNode;
    displayMessage?: boolean;
    displayInfo?: boolean;
    infoNode?: ReactNode;
    socialProvidersNode?: ReactNode;
    children: ReactNode;
};

export function Template({
    kcContext,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    i18n: _i18n,
    headerNode,
    displayMessage = true,
    displayInfo = false,
    infoNode = null,
    socialProvidersNode = null,
    children,
}: Props) {
    const { message, isAppInitiatedAction } = kcContext;

    return (
        <TooltipProvider>
            {/* House-style page: white body between the regtransfers.co.uk masthead and footer.
                rt-house keeps the light palette even on the -dark theme variant (see main.css). */}
            <div className="rt-house min-h-svh flex flex-col bg-white text-[#212529]">
                <SiteHeader />

                {/* Main content area - grows to fill space, centres the form */}
                <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:py-14">
                    <div className="w-full max-w-md">
                        <Card className="border border-[#e4e4e7] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.08)] ring-0 text-[#212529] rounded-[1rem] px-3">
                            <CardHeader>
                                <CardTitle className="text-[#212529]">{headerNode}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {/* Alert messages */}
                                    {displayMessage &&
                                        message !== undefined &&
                                        (message.type !== "warning" || !isAppInitiatedAction) && (
                                            <Alert
                                                variant={
                                                    message.type === "error" ? "inline" : "default"
                                                }
                                            >
                                                <AlertDescription
                                                    dangerouslySetInnerHTML={{ __html: message.summary }}
                                                />
                                            </Alert>
                                        )}

                                    {/* Form content */}
                                    {children}

                                    {/* Social providers below form */}
                                    {socialProvidersNode}

                                    {/* Registration / info section */}
                                    {displayInfo && (
                                        <div className="text-center text-sm text-[#52525b]">
                                            {infoNode}
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </main>

                <SiteFooter />
            </div>
        </TooltipProvider>
    );
}

/** The regtransfers.co.uk masthead without its navigation. Scrolls with the page (not sticky). */
function SiteHeader() {
    return (
        <header className="rt-site-header bg-[#1a1a1a] border-b-4 border-[#ffcc00]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
                <a href={SITE_URL} className="inline-flex shrink-0 border-0" aria-label={`${APP_NAME} home`}>
                    <img src={LOGO_URL} alt={APP_NAME} className="h-8 min-[400px]:h-9 sm:h-12 w-auto" />
                </a>
                <div className="text-right leading-tight">
                    <a
                        href={TELEPHONE_HREF}
                        className="inline-flex items-center gap-2 text-[#ffcc00] hover:text-white text-base min-[400px]:text-lg sm:text-2xl whitespace-nowrap"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                            className="hidden min-[400px]:block size-4 sm:size-5"
                        >
                            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24 11.36 11.36 0 0 0 3.58.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2Z" />
                        </svg>
                        {TELEPHONE}
                    </a>
                    <span className="block text-white text-[10px] min-[400px]:text-[11px] sm:text-xs mt-0.5 whitespace-nowrap">{OPENING_HOURS}</span>
                </div>
            </div>
        </header>
    );
}

/** The regtransfers.co.uk footer, cut down to contact details and the legal and FCA wording. */
function SiteFooter() {
    return (
        <footer className="rt-site-footer bg-[#1a1a1a] border-t-4 border-[#ffcc00] text-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-white/15">
                    <a href={SITE_URL} className="inline-flex shrink-0 border-0" aria-label={`${APP_NAME} home`}>
                        <img src={LOGO_URL} alt={APP_NAME} className="h-9 w-auto" />
                    </a>
                    <p className="text-sm text-white/90">
                        Call <a href={TELEPHONE_HREF}>{TELEPHONE}</a>{" "}
                        <span className="text-white/60">({OPENING_HOURS})</span>
                        <span className="hidden sm:inline text-white/40"> &bull; </span>
                        <br className="sm:hidden" />
                        Email <a href="mailto:sales@regtransfers.co.uk">sales@regtransfers.co.uk</a>
                    </p>
                </div>
                <div className="pt-5 text-white/60 text-[12px] leading-relaxed space-y-2">
                    <p>© 1982 - 2026 Reg Transfers Limited. All rights reserved. Registered in England and Wales. Company registration number 12142971. 'Regtransfers', 'Reg transfers' and the Regtransfers logo are registered trademarks of Registration Transfers Limited.</p>
                    <p>Credit subject to status and affordability. Terms &amp; Conditions apply (<a href="https://www.regtransfers.co.uk/company/terms#finance" target="_blank" rel="noopener noreferrer">details</a>). Reg Transfers is a trading name of Reg Transfers Limited. Reg Transfers Limited is the broker, not the lender. Reg Transfers Limited is authorised and regulated by the Financial Conduct Authority. FCA registration number 1050176. We can only introduce you to Secure Trust Bank PLC trading as V12 Retail Finance, who may be able to offer you finance facilities for your purchase. We will only introduce you to this lender. Credit is provided subject to age and status. Minimum spend applies. Not all products offered by Secure Trust Bank PLC are regulated by the Financial Conduct Authority.</p>
                </div>
            </div>
        </footer>
    );
}

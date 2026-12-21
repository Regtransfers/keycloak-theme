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
const OPENING_HOURS = "9am - 9pm, 7 days a week";
const CONTACT_URL = "https://www.regtransfers.co.uk/company/contact-us";
const WREATH_URL = "https://images.regtransfers.co.uk/websiteimages/graphics/wreath-40-64-w.webp";

// The site's own container and logo widths at each of its breakpoints, so the logo and phone number
// do not move when a customer goes from the site to the sign-in page.
const CONTAINER =
    "w-full mx-auto px-3 min-[576px]:max-w-[540px] min-[768px]:max-w-[720px] min-[992px]:max-w-[960px] min-[1200px]:max-w-[1140px] min-[1400px]:max-w-[1320px]";
const LOGO = "w-[100px] min-[360px]:w-[150px] min-[576px]:w-[200px] h-auto";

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
            {/* House-style page: white body between the regtransfers.co.uk masthead and footer, with
                the form in the same flat, square panel as the site's contact form. */}
            <div className="min-h-svh flex flex-col bg-white text-[#212529]">
                <SiteHeader />

                {/* Main content area - grows to fill space, centres the form */}
                <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:py-14">
                    <div className="w-full max-w-md">
                        <Card className="border border-border bg-card ring-0 text-[#212529] rounded-none px-0 sm:px-2">
                            {headerNode && (
                                <CardHeader>
                                    <CardTitle className="kc-display-heading font-bold text-[#212529]">{headerNode}</CardTitle>
                                </CardHeader>
                            )}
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

/**
 * The regtransfers.co.uk masthead without its navigation. Scrolls with the page (not sticky).
 * As on the site, the phone number is a button below 1200px, and plain text with the hours above.
 */
function SiteHeader() {
    return (
        <header className="rt-site-header bg-[#212529] text-white">
            <div className={`${CONTAINER} min-h-[74px] min-[1200px]:min-h-[110px] py-2 flex items-center justify-between gap-3`}>
                <a href={SITE_URL} className="inline-flex shrink-0 border-0" aria-label={`${APP_NAME} home`}>
                    <img src={LOGO_URL} alt={APP_NAME} width={200} height={40} className={LOGO} />
                </a>
                <div className="text-right">
                    <a
                        href={TELEPHONE_HREF}
                        className="inline-flex items-center gap-1 min-[1200px]:gap-[5px] whitespace-nowrap text-[#ffe100] hover:text-white rounded-[4px] border border-white/10 bg-black/25 px-2 h-[42px] text-[13px] min-[360px]:text-[15px] min-[1200px]:h-auto min-[1200px]:border-0 min-[1200px]:bg-transparent min-[1200px]:p-0 min-[1200px]:text-[19.2px] min-[1200px]:leading-[28.8px] min-[1200px]:font-light"
                    >
                        <PhoneIcon className="size-[10px] min-[1200px]:size-[13px] text-white" />
                        {TELEPHONE}
                    </a>
                    <p className="hidden min-[1200px]:block text-[13px] leading-[19.5px]">{OPENING_HOURS}</p>
                </div>
            </div>
        </header>
    );
}

/** The regtransfers.co.uk footer without its menus: logo, contact details, legal and FCA wording. */
function SiteFooter() {
    return (
        <footer className="rt-site-footer bg-[#212529] text-white text-[13.76px] leading-[20.64px]">
            <div className={`${CONTAINER} pt-6 min-[1200px]:pt-12`}>
                <div className="flex flex-col min-[768px]:flex-row items-center min-[768px]:justify-between gap-4 pb-6 border-b border-[#6c757d]">
                    <div className="flex flex-col min-[768px]:flex-row items-center gap-4 min-[768px]:gap-7">
                        <a href={SITE_URL} className="inline-flex shrink-0 border-0" aria-label={`${APP_NAME} home`}>
                            <img src={LOGO_URL} alt={APP_NAME} width={200} height={40} className={LOGO} />
                        </a>
                        <img src={WREATH_URL} alt="Celebrating 40 years of Regtransfers" width={64} height={64} />
                    </div>
                    <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                        <p className="flex items-center gap-2">
                            <PhoneIcon className="size-4" />
                            <a href={TELEPHONE_HREF}>{TELEPHONE}</a>
                        </p>
                        <p className="flex items-center gap-2">
                            <MailIcon className="size-4" />
                            <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
                                Email us
                            </a>
                        </p>
                    </div>
                </div>
                <div className="py-4 min-[992px]:py-6 min-[1200px]:py-12 space-y-2">
                    <p>© 1982 - 2026 Reg Transfers Limited. All Rights Reserved | Company no. 12142971 | VAT no. 506985362 | Registered Address: 139 High Street South, Dunstable, Central Bedfordshire, LU6 3SS, United Kingdom. Registered in England and Wales.</p>
                    <p>Reg Transfers is a trading name of Reg Transfers Limited. Reg Transfers Limited is the broker, not the lender. Reg Transfers Limited is authorised and regulated by the Financial Conduct Authority. FCA registration number 1050176.</p>
                    <p>We can only introduce you to Secure Trust Bank PLC trading as V12 Retail Finance, who may be able to offer you finance facilities for your purchase. We will only introduce you to this lender. Credit is provided subject to age and status. Minimum spend applies.</p>
                    <p>Please be aware that PayPal Pay in 3 is a Deferred Payment Credit product and only the lending activity is regulated by the Financial Conduct Authority in relation to this product. The activity conducted by Reg Transfers Limited in making this payment option available is not regulated by the Financial Conduct Authority.</p>
                    <p>Credit subject to status and affordability. Terms &amp; Conditions apply (<a href="https://www.regtransfers.co.uk/company/terms#finance" target="_blank" rel="noopener noreferrer">details</a>).</p>
                </div>
            </div>
        </footer>
    );
}

// The site's own icons (Font Awesome solid glyphs, as regtransfers.co.uk serves them), so they fill
// their box the way the site's do.
function PhoneIcon({ className }: { className: string }) {
    return (
        <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" className={className}>
            <path d="M164.9 24.6c-7.7-18.6-28-28.5-47.4-23.2l-88 24C12.1 30.2 0 46 0 64C0 311.4 200.6 512 448 512c18 0 33.8-12.1 38.6-29.5l24-88c5.3-19.4-4.6-39.7-23.2-47.4l-96-40c-16.3-6.8-35.2-2.1-46.3 11.6L304.7 368C234.3 334.7 177.3 277.7 144 207.3L193.3 167c13.7-11.2 18.4-30 11.6-46.3l-40-96z" />
        </svg>
    );
}

function MailIcon({ className }: { className: string }) {
    return (
        <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" className={className}>
            <path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z" />
        </svg>
    );
}

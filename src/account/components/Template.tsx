import type { ReactNode } from "react";
import { Template as LoginTemplate } from "../../login/components/Template";
import type { KcContext } from "../KcContext";
import type { I18n } from "../i18n";

type Props = {
    kcContext: KcContext & {
        pageId: string;
        url: { accountUrl: string };
        message?: { type: "success" | "warning" | "error" | "info"; summary: string };
    };
    i18n: I18n;
    headerNode?: ReactNode;
    displayMessage?: boolean;
    children: ReactNode;
};

/** Account pages use the sign-in pages' layout, so there is one header, footer and form panel. */
export function Template({ kcContext, i18n, headerNode, displayMessage = true, children }: Props) {
    return (
        <LoginTemplate kcContext={kcContext as never} i18n={i18n as never} headerNode={headerNode} displayMessage={displayMessage}>
            {children}
        </LoginTemplate>
    );
}

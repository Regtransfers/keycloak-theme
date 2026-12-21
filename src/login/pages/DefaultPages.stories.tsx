import type { Meta, StoryObj } from "@storybook/react";
import type { KcContext } from "../KcContext";
import { createKcPageStory } from "../KcPageStory";

// Screens without a page of their own here: Keycloakify's default content in the house layout.
const page = (pageId: KcContext["pageId"]): Story => {
    const { KcPageStory } = createKcPageStory({ pageId });
    return { name: pageId, render: () => <KcPageStory /> };
};

const meta = { title: "login/default pages" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Terms = page("terms.ftl");
export const LoginPassword = page("login-password.ftl");
export const SelectAuthenticator = page("select-authenticator.ftl");
export const SelectOrganization = page("select-organization.ftl");
export const WebauthnAuthenticate = page("webauthn-authenticate.ftl");
export const WebauthnRegister = page("webauthn-register.ftl");
export const WebauthnError = page("webauthn-error.ftl");
export const RecoveryCodesConfig = page("login-recovery-authn-code-config.ftl");
export const RecoveryCodesInput = page("login-recovery-authn-code-input.ftl");
export const ResetOtp = page("login-reset-otp.ftl");
export const DeviceCode = page("login-oauth2-device-verify-user-code.ftl");
export const OauthGrant = page("login-oauth-grant.ftl");
export const DeleteCredential = page("delete-credential.ftl");
export const DeleteAccount = page("delete-account-confirm.ftl");
export const X509 = page("login-x509-info.ftl");
export const LinkIdpAction = page("link-idp-action.ftl");
export const Code = page("code.ftl");

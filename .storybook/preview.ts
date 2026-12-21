import type { Preview } from "@storybook/react";
import "../src/login/main.css";

const preview: Preview = {
    parameters: {
        // Every page fills the screen, as it does in Keycloak. The default adds padding around it.
        layout: "fullscreen",
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i
            }
        }
    }
};

export default preview;

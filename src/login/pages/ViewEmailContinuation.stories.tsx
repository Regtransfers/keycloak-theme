import type { Meta, StoryObj } from "@storybook/react";
import { createKcPageStory } from "../KcPageStory";

const { KcPageStory } = createKcPageStory({ pageId: "view-email-continuation.ftl" });

const meta = {
    title: "login/view-email-continuation.ftl",
    component: KcPageStory,
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

// Any JSON without a "state" keeps the page waiting. With no pollingUrl it reloads every 5 seconds.
export const Default: Story = {
    render: () => <KcPageStory kcContext={{ pollingUrl: "/index.json" }} />,
};

import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
    basePath: "/api/v1/auth",
    plugins: [
        inferAdditionalFields(
            {
                user:
                {
                    role:
                    {
                        type: "string",
                        input: false
                    }
                }
            }
        )
    ],
});
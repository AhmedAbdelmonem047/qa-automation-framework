import type { APIRequestContext } from "@playwright/test";
import { ApiClient, type AuthCredentials } from "./api-client";
import { AuthTokenResponseSchema } from "./schemas/booking.schema";

export function getApiBaseUrl(): string {
  const baseURL = process.env.API_BASE_URL?.trim();

  if (!baseURL) {
    throw new Error("API_BASE_URL is not defined in the environment.");
  }

  return baseURL;
}

export async function createApiToken(
  request: APIRequestContext,
  credentials: AuthCredentials,
): Promise<string> {
  const response = await new ApiClient(request).createToken(credentials);

  if (!response.ok()) {
    throw new Error(
      `API authentication failed (${response.status()}): ${await response.text()}`,
    );
  }

  const responseBody = AuthTokenResponseSchema.parse(await response.json());
  return responseBody.token;
}

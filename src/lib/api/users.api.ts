import { httpClient } from "@/lib/api/http-client";
import { toUser, unwrap, type RawUser } from "@/lib/api/mappers";

export const usersApi = {
  search: async (query: string) => {
    const { data } = await httpClient.get<RawUser[] | { data: RawUser[] }>(
      "/users/search",
      { params: { q: query } },
    );
    return unwrap(data).map(toUser);
  },
};

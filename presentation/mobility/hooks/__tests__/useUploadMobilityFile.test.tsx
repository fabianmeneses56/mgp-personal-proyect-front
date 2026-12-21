import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { PropsWithChildren } from "react";
import { Alert } from "react-native";

import { uploadMobilityFile } from "@/core/mobility/actions/upload-mobility-file.action";
import { MobilityFile } from "@/core/mobility/interfaces/mobility-file.interface";
import { MOBILITY_FILES_QUERY_KEY } from "@/presentation/mobility/hooks/useMobilityFiles";
import { useUploadMobilityFile } from "@/presentation/mobility/hooks/useUploadMobilityFile";

jest.mock("@/core/mobility/actions/upload-mobility-file.action");
jest.mock("@/core/mobility/actions/get-mobility-files.action", () => ({
  getMobilityFiles: jest.fn().mockResolvedValue([]),
}));

const mockedUpload = uploadMobilityFile as jest.MockedFunction<
  typeof uploadMobilityFile
>;
const mockedAlert = Alert.alert as jest.Mock;

const picked = {
  uri: "file:///photo.jpg",
  fileName: "photo.jpg",
  mimeType: "image/jpeg",
};

const createClient = () =>
  new QueryClient({
    defaultOptions: {
      // Infinity keeps the observer-less cache entry around to assert on it;
      // it schedules no gc timer, so it does not leak past the test.
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false, gcTime: 0 },
    },
  });

const wrapperFor = (client: QueryClient) => {
  const Wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return Wrapper;
};

afterEach(() => {
  jest.clearAllMocks();
});

describe("useUploadMobilityFile", () => {
  it("prepends the uploaded file to the mobility-files cache", async () => {
    const existing: MobilityFile = {
      id: "file-0",
      url: "https://cdn.example.com/old.pdf",
      mimeType: "application/pdf",
    };
    const uploaded: MobilityFile = {
      id: "file-1",
      url: "https://cdn.example.com/photo.jpg",
      mimeType: "image/jpeg",
    };
    mockedUpload.mockResolvedValue(uploaded);

    const client = createClient();
    client.setQueryData(MOBILITY_FILES_QUERY_KEY, [existing]);
    const setDataSpy = jest.spyOn(client, "setQueryData");

    const { result } = await renderHook(() => useUploadMobilityFile(), {
      wrapper: wrapperFor(client),
    });

    await act(() => {
      result.current.upload(picked);
    });
    await waitFor(() => expect(setDataSpy).toHaveBeenCalled());

    expect(client.getQueryData(MOBILITY_FILES_QUERY_KEY)).toEqual([
      uploaded,
      existing,
    ]);
  });

  it("alerts the error message when the upload fails", async () => {
    mockedUpload.mockRejectedValue(new Error("El archivo supera 5 MB."));

    const { result } = await renderHook(() => useUploadMobilityFile(), {
      wrapper: wrapperFor(createClient()),
    });

    await act(() => {
      result.current.upload(picked);
    });
    await waitFor(() => expect(mockedAlert).toHaveBeenCalled());

    expect(mockedAlert).toHaveBeenCalledWith(
      "Error",
      "El archivo supera 5 MB.",
    );
  });
});

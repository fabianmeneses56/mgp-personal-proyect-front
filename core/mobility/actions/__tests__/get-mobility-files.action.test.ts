import { getMobilityFiles } from "@/core/mobility/actions/get-mobility-files.action";
import { mgpApi } from "@/core/api/mgpApi";

jest.mock("@/core/api/mgpApi", () => ({
  mgpApi: {
    get: jest.fn(),
  },
}));

const mockedMgpApi = mgpApi as jest.Mocked<typeof mgpApi>;

describe("getMobilityFiles", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("returns the list from GET /mobility-exercises/files", async () => {
    const files = [
      {
        id: "file-1",
        url: "https://cdn.example.com/a.pdf",
        mimeType: "application/pdf",
        sizeBytes: 183204,
        createdAt: "2026-12-21T15:51:22.000Z",
      },
    ];
    mockedMgpApi.get.mockResolvedValue({ data: files });

    await expect(getMobilityFiles()).resolves.toEqual(files);
    expect(mockedMgpApi.get).toHaveBeenCalledWith("/mobility-exercises/files");
  });

  it("falls back to a generic message when the error has no response message", async () => {
    mockedMgpApi.get.mockRejectedValue(new Error("Network error"));

    await expect(getMobilityFiles()).rejects.toThrow(
      "Error al obtener los archivos de movilidad",
    );
  });
});

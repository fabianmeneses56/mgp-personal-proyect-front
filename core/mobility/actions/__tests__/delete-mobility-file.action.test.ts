import { deleteMobilityFile } from "@/core/mobility/actions/delete-mobility-file.action";
import { mgpApi } from "@/core/api/mgpApi";

jest.mock("@/core/api/mgpApi", () => ({
  mgpApi: {
    delete: jest.fn(),
  },
}));

const mockedMgpApi = mgpApi as jest.Mocked<typeof mgpApi>;

describe("deleteMobilityFile", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("calls DELETE /mobility-exercises/files/:id", async () => {
    mockedMgpApi.delete.mockResolvedValue({ status: 204 });

    await deleteMobilityFile("file-1");

    expect(mockedMgpApi.delete).toHaveBeenCalledWith(
      "/mobility-exercises/files/file-1",
    );
  });

  it("treats a 404 as success", async () => {
    mockedMgpApi.delete.mockRejectedValue({
      isAxiosError: true,
      response: { status: 404, data: { message: "Not found" } },
    });

    await expect(deleteMobilityFile("file-1")).resolves.toBeUndefined();
  });

  it("propagates the response message for other errors", async () => {
    mockedMgpApi.delete.mockRejectedValue({
      isAxiosError: true,
      response: { status: 500, data: { message: "Internal error" } },
    });

    await expect(deleteMobilityFile("file-1")).rejects.toThrow(
      "Internal error",
    );
  });

  it("falls back to a generic message when the error has no response", async () => {
    mockedMgpApi.delete.mockRejectedValue(new Error("Network error"));

    await expect(deleteMobilityFile("file-1")).rejects.toThrow(
      "Error al eliminar el archivo",
    );
  });
});

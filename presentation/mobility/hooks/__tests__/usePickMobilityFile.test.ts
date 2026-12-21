import * as ImagePicker from "expo-image-picker";

import { usePickMobilityFile } from "@/presentation/mobility/hooks/usePickMobilityFile";

jest.mock("expo-image-picker", () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  UIImagePickerPreferredAssetRepresentationMode: {
    Automatic: "automatic",
    Compatible: "compatible",
    Current: "current",
  },
}));

const mockedPicker = ImagePicker as jest.Mocked<typeof ImagePicker>;

describe("usePickMobilityFile — pickImage", () => {
  beforeEach(() => {
    mockedPicker.requestMediaLibraryPermissionsAsync.mockResolvedValue({
      granted: true,
    } as ImagePicker.MediaLibraryPermissionResponse);
    mockedPicker.launchImageLibraryAsync.mockResolvedValue({
      canceled: true,
      assets: null,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Without `allowsEditing`, iOS opens PHPicker, which defaults to the
  // "current" representation: a HEIC photo comes back as raw HEIC bytes, even
  // with `quality` < 1, and the backend rejects it. "compatible" makes the
  // system transcode it to JPEG.
  it("asks iOS for the compatible representation so HEIC photos arrive as JPEG", async () => {
    await usePickMobilityFile().pickImage();

    expect(mockedPicker.launchImageLibraryAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        preferredAssetRepresentationMode:
          ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      }),
    );
  });
});

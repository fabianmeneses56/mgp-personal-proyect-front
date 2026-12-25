import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";

import PhotoGallery from "../PhotoGallery";

const photos = [1, 2, 3].map((number) => ({
  id: `p${number}`,
  url: `https://files.test/${number}.jpg`,
}));

const openPhoto = (number: number) =>
  userEvent.click(screen.getByRole("button", { name: `Ver foto ${number}` }));
const viewer = () => screen.queryByRole("dialog");
const shownPhoto = () =>
  viewer()?.querySelector("img")?.getAttribute("src")?.split("/").pop();
const swipe = (fromX: number, toX: number) => {
  const image = viewer()!.querySelector("img")!;
  fireEvent.touchStart(image, { touches: [{ clientX: fromX, clientY: 100 }] });
  fireEvent.touchEnd(image, {
    touches: [],
    changedTouches: [{ clientX: toX, clientY: 110 }],
  });
};

describe("photo viewer", () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <PhotoGallery recordId="r1" photos={photos} />
      </MemoryRouter>,
    );
  });

  it("opens the chosen photo and moves with the buttons, up to the ends", async () => {
    expect(viewer()).not.toBeInTheDocument();
    await openPhoto(2);
    expect(shownPhoto()).toBe("2.jpg");
    expect(screen.getByText("2 de 3")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Foto siguiente" }));
    expect(shownPhoto()).toBe("3.jpg");
    expect(
      screen.queryByRole("button", { name: "Foto siguiente" }),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Foto anterior" }));
    await userEvent.click(screen.getByRole("button", { name: "Foto anterior" }));
    expect(shownPhoto()).toBe("1.jpg");
    expect(
      screen.queryByRole("button", { name: "Foto anterior" }),
    ).not.toBeInTheDocument();
  });

  it("moves with the arrow keys", async () => {
    await openPhoto(1);
    fireEvent.keyDown(viewer()!, { key: "ArrowLeft" });
    expect(shownPhoto()).toBe("1.jpg");
    fireEvent.keyDown(viewer()!, { key: "ArrowRight" });
    expect(shownPhoto()).toBe("2.jpg");
  });

  it("moves by swiping, but not while zoomed in", async () => {
    await openPhoto(1);
    swipe(300, 100);
    expect(shownPhoto()).toBe("2.jpg");
    swipe(100, 300);
    expect(shownPhoto()).toBe("1.jpg");
    swipe(300, 290);
    expect(shownPhoto()).toBe("1.jpg");

    await userEvent.click(screen.getByRole("button", { name: "Ampliar foto" }));
    swipe(300, 100);
    expect(shownPhoto()).toBe("1.jpg");
  });

  it("goes back to the fitted size when the photo changes", async () => {
    await openPhoto(1);
    await userEvent.click(screen.getByRole("button", { name: "Ampliar foto" }));
    expect(
      screen.getByRole("button", { name: "Ajustar foto" }),
    ).toBeInTheDocument();
    fireEvent.keyDown(viewer()!, { key: "ArrowRight" });
    expect(
      screen.getByRole("button", { name: "Ampliar foto" }),
    ).toBeInTheDocument();
  });

  it("closes with the button, with Esc and by clicking outside the photo", async () => {
    await openPhoto(1);
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(viewer()).not.toBeInTheDocument();

    await openPhoto(1);
    // What browsers fire on Esc.
    fireEvent(viewer()!, new Event("cancel", { cancelable: true }));
    expect(viewer()).not.toBeInTheDocument();

    await openPhoto(1);
    await userEvent.click(screen.getByTestId("photo-stage"));
    expect(viewer()).not.toBeInTheDocument();
  });
});

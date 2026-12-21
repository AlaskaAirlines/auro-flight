import { aTimeout, expect, fixture, html } from "@open-wc/testing";
import "../src/registered";

describe("auro-flight-main", () => {
  it("auro-flight-main is accessible", async () => {
    const el = await fixture(html`
      <auro-flight-main departureStation="SEA" departureTime="2022-05-04T00:30:00-07:00" arrivalTime="2022-05-04T11:55:00-04:00" arrivalStation="PVD"></auro-flight-main>
    `);

    await expect(el).to.be.accessible();
  });

  it("auro-flight-main fills in information as expected", async () => {
    const el = await fixture(html`
      <auro-flight-main departureTime="2022-05-04T00:30:00-07:00" departureStation="SEA" arrivalTime="2022-05-04T11:55:00-04:00" arrivalStation="PVD" reroutedArrivalStation="SFO" reroutedDepartureStation="LAX"></auro-flight-main>
    `);

    await expect(
      el.shadowRoot
        .querySelector(".departureTime")
        .querySelector("[auro-datetime]")
        .getAttribute("value"),
    ).to.equal("2022-05-04T00:30:00-07:00");
    await expect(
      el.shadowRoot
        .querySelector(".arrivalTime")
        .querySelector("[auro-datetime]")
        .getAttribute("value"),
    ).to.equal("2022-05-04T11:55:00-04:00");
    await expect(
      el.shadowRoot.querySelector(".departureStation").textContent.trim(),
    ).to.contain("SEA");
    await expect(
      el.shadowRoot.querySelector(".arrivalStation").textContent.trim(),
    ).to.contain("PVD");
  });

  it("auro-flight-main custom element is defined", async () => {
    const el = await Boolean(customElements.get("auro-flight-main"));

    await expect(el).to.be.true;
  });

  it("auro flight with a departure reroute shows visual strikethrough", async () => {
    const el = await fixture(html`
      <auro-flight-main
        departureTime="2022-05-04T00:30:00-07:00"
        departureStation="SEA"
        arrivalTime="2022-05-04T11:55:00-04:00"
        arrivalStation="PVD"
        reroutedDepartureStation="LAX">
      </auro-flight-main>
    `);

    const departureRerouteSpan = el.shadowRoot.querySelector(
      ".departureStation .util_lineThrough",
    );
    const arrivalRerouteSpan = el.shadowRoot.querySelector(
      ".arrivalStation .util_lineThrough",
    );

    await expect(arrivalRerouteSpan).to.be.null;
    await expect(departureRerouteSpan.textContent.includes("SEA")).is.true;
  });

  it("auro flight with an arrival reroute shows visual strikethrough", async () => {
    const el = await fixture(html`
      <auro-flight-main
        departureTime="2022-05-04T00:30:00-07:00"
        departureStation="SEA"
        arrivalTime="2022-05-04T11:55:00-04:00"
        arrivalStation="PVD"
        reroutedArrivalStation="SFO">
      </auro-flight-main>
    `);

    const departureRerouteSpan = el.shadowRoot.querySelector(
      ".departureStation .util_lineThrough",
    );
    const arrivalRerouteSpan = el.shadowRoot.querySelector(
      ".arrivalStation .util_lineThrough",
    );

    await expect(arrivalRerouteSpan.textContent.includes("PVD")).is.true;
    await expect(departureRerouteSpan).to.be.null;
  });

  it("auro flight with both reroutes shows visual strikethroughs", async () => {
    const el = await fixture(html`
      <auro-flight-main
        departureTime="2022-05-04T00:30:00-07:00"
        departureStation="SEA"
        arrivalTime="2022-05-04T11:55:00-04:00"
        arrivalStation="PVD"
        reroutedArrivalStation="SFO"
        reroutedDepartureStation="LAX">
      </auro-flight-main>
    `);

    const departureRerouteSpan = el.shadowRoot.querySelector(
      ".departureStation .util_lineThrough",
    );
    const arrivalRerouteSpan = el.shadowRoot.querySelector(
      ".arrivalStation .util_lineThrough",
    );

    await expect(arrivalRerouteSpan.textContent.includes("PVD")).is.true;
    await expect(departureRerouteSpan.textContent.includes("SEA")).is.true;
  });

  it("doesn't warn about an empty value when auro-flight renders before its times are set", async () => {
    const warnings = [];
    const originalWarn = console.warn;
    console.warn = (...args) => warnings.push(args.join(" "));

    try {
      const flight = document.createElement("auro-flight");
      document.body.appendChild(flight);
      await flight.updateComplete;
      await aTimeout(0);

      const main = flight.shadowRoot.querySelector("auro-flight-main");
      await main.updateComplete;
      await expect(
        main.shadowRoot.querySelectorAll("[auro-datetime]").length,
      ).to.equal(0);

      flight.setAttribute("departureTime", "2022-05-04T00:30:00-07:00");
      flight.setAttribute("arrivalTime", "2022-05-04T11:55:00-04:00");
      await flight.updateComplete;
      await main.updateComplete;

      await expect(
        main.shadowRoot
          .querySelector(".departureTime [auro-datetime]")
          .getAttribute("value"),
      ).to.equal("2022-05-04T00:30:00-07:00");
      await expect(
        main.shadowRoot
          .querySelector(".arrivalTime [auro-datetime]")
          .getAttribute("value"),
      ).to.equal("2022-05-04T11:55:00-04:00");

      flight.remove();
    } finally {
      console.warn = originalWarn;
    }

    await expect(
      warnings.filter((warning) => warning.includes("auro-datetime")),
    ).to.deep.equal([]);
  });
});

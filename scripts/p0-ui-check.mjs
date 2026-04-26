import { chromium } from "@playwright/test";

const BASE_URL = process.env.P0_BASE_URL ?? "http://localhost:19007";

const T = {
  homeMonthlyTotal: "\u4eca\u6708\u306e\u7dcf\u652f\u51fa",
  eventsList: "\u30a4\u30d9\u30f3\u30c8\u4e00\u89a7",
  reportCategory: "\u30ab\u30c6\u30b4\u30ea\u5225\u96c6\u8a08",
  settingsPlan: "\u73fe\u5728\u30d7\u30e9\u30f3",
  oshiManagement: "\u63a8\u3057\u7ba1\u7406",
  activeOshi: "active\u63a8\u3057",
  addOshi: "\u63a8\u3057\u8ffd\u52a0",
  save: "\u4fdd\u5b58",
  update: "\u66f4\u65b0",
  upgradeRequired: "\u30a2\u30c3\u30d7\u30b0\u30ec\u30fc\u30c9\u304c\u5fc5\u8981\u3067\u3059",
  later: "\u3042\u3068\u3067",
  archived: "archive\u6e08\u307f",
  eventAdd: "\u30a4\u30d9\u30f3\u30c8\u8ffd\u52a0",
  eventTitleRequired: "\u30a4\u30d9\u30f3\u30c8\u540d *",
  expenseAdd: "\u652f\u51fa\u8ffd\u52a0",
  goodsAdd: "\u30b0\u30c3\u30ba\u8ffd\u52a0",
  goodsPurchased: "\u8cfc\u5165\u6e08",
  ruleGoodsExpense:
    "\u8cfc\u5165\u6e08\u307fGoods\u306f\u3001Expense\u306b\u767b\u9332\u3057\u306a\u3044\u3068\u6708\u6b21\u652f\u51fa\u306b\u542b\u307e\u308c\u307e\u305b\u3093\u3002",
  adMock: "\u5e83\u544a\u67a0\uff08v0\u30e2\u30c3\u30af\uff09",
  stageApplying: "\u5fdc\u52df\u4e2d",
  stageConfirmed: "\u78ba\u5b9a",
  ticketApplied: "\u7533\u8fbc\u6e08",
  ticketPaid: "\u652f\u6255\u6e08",
  edit: "\u7de8\u96c6",
  delete: "\u524a\u9664",
  expenseRefund: "\u8fd4\u91d1",
  transport: "\u4ea4\u901a"
};

const results = [];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const go = async (page, path) => {
  await page.goto(`${BASE_URL}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await sleep(500);
};

const runCheck = async (name, fn) => {
  try {
    await fn();
    results.push({ name, ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    results.push({ name, ok: false, message });
  }
};

const visibleLocatorByText = async (page, text, exact = false) => {
  const candidates = [
    page.getByRole("tab", { name: text, exact }),
    page.getByRole("button", { name: text, exact }),
    page.getByRole("link", { name: text, exact }),
    page.getByText(text, { exact })
  ];

  for (const candidate of candidates) {
    const count = await candidate.count();
    for (let i = 0; i < count; i += 1) {
      const item = candidate.nth(i);
      if (await item.isVisible()) {
        return item;
      }
    }
  }
  return null;
};

const expectText = async (page, text, timeout = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const hit = await visibleLocatorByText(page, text);
    if (hit) {
      return;
    }
    await sleep(200);
  }
  throw new Error(`Visible text not found: ${text}`);
};

const clickText = async (page, text, timeout = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const hit = await visibleLocatorByText(page, text);
    if (hit) {
      await hit.click({ force: true });
      return;
    }
    await sleep(200);
  }
  throw new Error(`Clickable text not found: ${text}`);
};

const clickTextAtVisibleIndex = async (page, text, index, timeout = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const loc = page.getByText(text, { exact: true });
    const count = await loc.count();
    const visible = [];
    for (let i = 0; i < count; i += 1) {
      const item = loc.nth(i);
      if (await item.isVisible()) {
        visible.push(item);
      }
    }
    if (visible.length > index) {
      await visible[index].click({ force: true });
      return;
    }
    await sleep(200);
  }
  throw new Error(`Clickable text at index not found: ${text}[${index}]`);
};

const clickLastVisibleText = async (page, text, timeout = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const loc = page.getByText(text, { exact: true });
    const count = await loc.count();
    const visible = [];
    for (let i = 0; i < count; i += 1) {
      const item = loc.nth(i);
      if (await item.isVisible()) {
        visible.push(item);
      }
    }
    if (visible.length > 0) {
      await visible[visible.length - 1].click({ force: true });
      return;
    }
    await sleep(200);
  }
  throw new Error(`Clickable last text not found: ${text}`);
};

const fillVisibleInput = async (page, index, value) => {
  const input = page.locator("input:visible").nth(index);
  await input.waitFor({ state: "visible", timeout: 20000 });
  await input.fill(value);
};

const assertAdVisible = async (page) => {
  const ad = await visibleLocatorByText(page, T.adMock);
  if (!ad) {
    throw new Error("Ad mock not visible on free screen");
  }
};

const assertAdHidden = async (page) => {
  const ad = await visibleLocatorByText(page, T.adMock);
  if (ad) {
    throw new Error("Ad mock is visible on ad-forbidden screen");
  }
};

const run = async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.on("dialog", async (dialog) => {
    await dialog.accept();
  });

  try {
    await page.goto(BASE_URL, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.evaluate(() => localStorage.clear());
    await page.goto(BASE_URL, { waitUntil: "domcontentloaded", timeout: 60000 });
    await sleep(1500);
    await expectText(page, T.homeMonthlyTotal);

    await runCheck("主要導線の手動確認（Home/Events/Report/Settings）", async () => {
      await expectText(page, T.homeMonthlyTotal);
      await assertAdVisible(page);

      await clickText(page, "Events");
      await expectText(page, T.eventsList);
      await assertAdVisible(page);

      await clickText(page, "Report");
      await expectText(page, T.reportCategory);
      await expectText(page, T.ruleGoodsExpense);
      await assertAdVisible(page);

      await clickText(page, "Settings");
      await expectText(page, T.settingsPlan);
      await assertAdVisible(page);
    });

    await runCheck("CRUD手動確認（Oshi）+ Free制限/枠解放", async () => {
      await clickText(page, T.oshiManagement);
      await expectText(page, T.activeOshi);

      await clickText(page, T.addOshi);
      await fillVisibleInput(page, 0, "OSHI_A");
      await clickText(page, T.save);
      await expectText(page, "OSHI_A");

      await clickText(page, T.addOshi);
      await expectText(page, T.upgradeRequired);
      await clickText(page, T.later);

      await clickText(page, "archive");
      await expectText(page, T.archived);

      await clickText(page, T.addOshi);
      await fillVisibleInput(page, 0, "OSHI_B");
      await clickText(page, T.save);
      await expectText(page, "OSHI_B");

      await clickTextAtVisibleIndex(page, T.edit, 0);
      await fillVisibleInput(page, 0, "OSHI_B_EDIT");
      await clickText(page, T.update);
      await expectText(page, "OSHI_B_EDIT");
    });

    await runCheck("CRUD手動確認（Event）+ EventStage/TicketStatus更新", async () => {
      await go(page, "/events");
      await expectText(page, T.eventsList);

      for (let i = 1; i <= 10; i += 1) {
        await clickText(page, T.eventAdd);
        await expectText(page, T.eventTitleRequired);
        await assertAdHidden(page);

        await fillVisibleInput(page, 0, `EV${i}`);
        await fillVisibleInput(page, 1, `2026-05-${String(i).padStart(2, "0")}`);
        await clickText(page, "OSHI_B_EDIT");

        if (i === 1) {
          await clickText(page, T.stageApplying);
          await clickText(page, T.ticketApplied);
        }

        await clickText(page, T.save);
        await expectText(page, `EV${i}`);
        await assertAdHidden(page);

        if (i === 1) {
          await clickText(page, T.stageConfirmed);
          await clickText(page, T.ticketPaid);
          await go(page, "/events");
          await clickText(page, "EV1");
          await expectText(page, T.stageConfirmed);
          await expectText(page, T.ticketPaid);
        }

        await go(page, "/events");
        await expectText(page, T.eventsList);
      }
    });

    await runCheck("CRUD手動確認（Expense）+ refund減算確認", async () => {
      await go(page, "/events");
      await clickText(page, "EV1");
      await expectText(page, "EV1");

      await clickText(page, T.expenseAdd);
      await assertAdHidden(page);
      await fillVisibleInput(page, 0, "1200");
      await clickText(page, T.transport);
      await fillVisibleInput(page, 1, "2026-04-15");
      await clickText(page, T.save);

      await clickTextAtVisibleIndex(page, T.edit, 0);
      await fillVisibleInput(page, 0, "1500");
      await clickText(page, T.update);
      await clickTextAtVisibleIndex(page, T.edit, 0);
      const editedAmount = await page.locator("input:visible").nth(0).inputValue();
      if (editedAmount !== "1500") {
        throw new Error(`Expense edit not reflected. amount=${editedAmount}`);
      }
      await clickText(page, T.update);

      await clickText(page, T.expenseAdd);
      await fillVisibleInput(page, 0, "200");
      await clickText(page, T.expenseRefund);
      await fillVisibleInput(page, 1, "2026-04-16");
      await clickText(page, T.save);

      const expenseStoreRaw = await page.evaluate(() => localStorage.getItem("oshi-app:expenses"));
      const expenseStore = expenseStoreRaw ? JSON.parse(expenseStoreRaw) : null;
      const expenses = expenseStore?.state?.expenses ?? [];
      const ev1Sum = expenses
        .filter((item) => item.eventId && item.eventId === expenses[0]?.eventId)
        .reduce(
          (sum, item) => sum + (item.entryType === "refund" ? -Number(item.amount) : Number(item.amount)),
          0
        );
      if (ev1Sum !== 1300) {
        throw new Error(`Refund aggregation mismatch in storage. total=${ev1Sum}`);
      }

      await go(page, "/report");
      const reportText = await page.evaluate(() => document.body.innerText);
      if (!reportText.includes("1300") && !reportText.includes("1,300")) {
        throw new Error("Report total does not reflect refund deduction");
      }

      await go(page, "/events");
      await clickText(page, "EV1");
      await clickTextAtVisibleIndex(page, T.delete, 0);
      await sleep(500);
    });

    await runCheck("CRUD手動確認（Goods）", async () => {
      await go(page, "/events");
      await clickText(page, "EV1");
      await expectText(page, "EV1");

      await clickText(page, T.goodsAdd);
      await assertAdHidden(page);
      await fillVisibleInput(page, 0, "PENLIGHT");
      await clickText(page, T.goodsPurchased);
      await fillVisibleInput(page, 2, "800");
      await clickText(page, T.save);
      await expectText(page, "PENLIGHT");

      const goodsRaw = await page.evaluate(() => localStorage.getItem("oshi-app:goods"));
      const goodsStore = goodsRaw ? JSON.parse(goodsRaw) : null;
      const latestGoods = goodsStore?.state?.goodsItems?.at(-1);
      if (!latestGoods?.id || !latestGoods?.eventId) {
        throw new Error("Created goods id/eventId not found in storage");
      }
      await go(page, `/events/${latestGoods.eventId}/goods/${latestGoods.id}/edit`);

      await fillVisibleInput(page, 0, "PENLIGHT_EDIT");
      const inputCount = await page.locator("input:visible").count();
      await fillVisibleInput(page, inputCount - 1, "900");
      await clickText(page, T.update);
      await expectText(page, "PENLIGHT_EDIT");

      await clickLastVisibleText(page, T.delete);
      await sleep(500);
    });

    await runCheck("Free制限とarchive後の枠解放（Event）", async () => {
      await go(page, "/events");
      await clickText(page, T.eventAdd);
      await expectText(page, T.upgradeRequired);
      await clickText(page, T.later);

      await clickText(page, "archive");
      await clickText(page, T.eventAdd);
      await expectText(page, T.eventTitleRequired);
      await assertAdHidden(page);
      await go(page, "/events");
    });

    await runCheck("広告がEventDetail/Formに出ないこと", async () => {
      await go(page, "/events");
      await clickText(page, "EV2");
      await assertAdHidden(page);
      await clickText(page, T.expenseAdd);
      await assertAdHidden(page);
      await go(page, "/events");
      await clickText(page, T.eventAdd);
      await assertAdHidden(page);
    });
  } finally {
    await browser.close();
  }

  const failed = results.filter((item) => !item.ok);
  console.log(JSON.stringify({ baseUrl: BASE_URL, results }, null, 2));
  if (failed.length > 0) {
    process.exitCode = 1;
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

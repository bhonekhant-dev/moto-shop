import { rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { categories, fitments } from "@/lib/categories";
import { isProductList, isShopSettings, saveProblems } from "@/lib/store";

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return Response.json({ ok: false, error: "read-only" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "bad-json" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, error: "bad-body" }, { status: 400 });
  }

  const { shop, products } = body as { shop?: unknown; products?: unknown };
  if (!isShopSettings(shop) || !isProductList(products)) {
    return Response.json(
      { ok: false, error: "invalid", problems: ["Catalog shape is not valid. Check names, prices, and the passcode (at least 4 characters)."] },
      { status: 400 },
    );
  }

  const problems = saveProblems(
    products,
    categories.map((category) => category.id),
    fitments.map((fitment) => fitment.id),
  );
  if (problems.length > 0) {
    return Response.json({ ok: false, error: "invalid", problems }, { status: 400 });
  }

  const directory = path.join(process.cwd(), "data");
  await writeAtomic(path.join(directory, "shop.json"), shop);
  await writeAtomic(path.join(directory, "products.json"), products);
  return Response.json({ ok: true });
}

async function writeAtomic(file: string, data: unknown) {
  const temporary = `${file}.tmp`;
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await rename(temporary, file);
}

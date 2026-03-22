import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

function parseNumber(value: unknown) {
  if (value === null || value === undefined) return null;

  const cleaned = String(value).trim().replace(/"/g, "");
  if (!cleaned) return null;

  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? null : num;
}

function firstNumber(row: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = parseNumber(row[key]);
    if (value !== null) return value;
  }
  return null;
}

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "data", "fuel.csv");
    const csv = fs.readFileSync(filePath, "utf-8");

    const records = parse(csv, {
      columns: true,
      skip_empty_lines: true,
    });

    const stations = records
      .map((row: any) => {
        const petrol = firstNumber(row, [
          "forecourts.fuel_price.E10",
          "forecourts.fuel_price.E5",
          "forecourts.fuel_price.unleaded",
        ]);

        const diesel = firstNumber(row, [
          "forecourts.fuel_price.B7",
          "forecourts.fuel_price.diesel",
          "forecourts.fuel_price.D",
        ]);

        const lat = parseNumber(row["forecourts.location.latitude"]);
        const lng = parseNumber(row["forecourts.location.longitude"]);

        return {
          name: row["forecourts.trading_name"] || row["forecourts.brand_name"] || null,
          brand: row["forecourts.brand_name"] || null,
          petrol,
          diesel,
          lat,
          lng,
        };
      })
      .filter(
        (station) =>
          station.name &&
          station.lat !== null &&
          station.lng !== null &&
          (station.petrol !== null || station.diesel !== null)
      );

    return NextResponse.json({ stations });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to load CSV" },
      { status: 500 }
    );
  }
}
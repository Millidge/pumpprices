export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const postcode = searchParams.get("postcode")

  if (!postcode) {
    return Response.json({ error: "No postcode provided" }, { status: 400 })
  }

  try {
    const res = await fetch(
      `https://api.postcodes.io/postcodes/${postcode}`
    )

    const data = await res.json()

    return Response.json(data)
  } catch (error) {
    return Response.json({ error: "Failed to fetch postcode" }, { status: 500 })
  }
}
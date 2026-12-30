export async function GET() {
  return Response.json(
    { error: "Calendar export is not part of this version yet." },
    { status: 501 },
  );
}

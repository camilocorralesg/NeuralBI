/** Where the site was looked at before it was the home. It is the server that sends whoever comes to the home: a page that redirects would first show the loading screen. */
export function GET() {
  return new Response(null, { status: 307, headers: { Location: '/NeuralBI' } });
}

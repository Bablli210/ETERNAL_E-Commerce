import { PageFrame } from "@/components/dashboard/PageFrame";
import { getScentIndex } from "@/lib/catalogue";
import { requireViewer } from "@/lib/dashboard/accounts";
import { readReviews, type PublishChoice, type Review } from "@/lib/reviews/store";
import { accessState } from "../_components/access";
import { StoreProblem } from "../_components/StoreProblem";
import { toggleReview } from "./actions";
import { Toolbar } from "../_components/Toolbar";

export const metadata = { title: { absolute: "Reviews · eternal Performance" } };

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const MAY: Record<PublishChoice, string> = { name: "Yes, with the name", anonymous: "Yes, without a name", no: "No, private" };

/** Owners and team: every review customers sent, newest first, with what each allowed us to publish. */
export default async function ReviewsPage() {
  const access = await accessState();
  if (access.state === "no-store" || access.state === "unreachable") return <StoreProblem state={access.state} />;
  const viewer = await requireViewer(["owner", "team"]);
  let reviews: Review[];
  try {
    reviews = (await readReviews()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (err) {
    console.error("[reviews] store:", err instanceof Error ? err.message : err);
    return <StoreProblem state="unreachable" />;
  }
  const titles = new Map((await getScentIndex()).map((e) => [e.handle, e.title]));

  return (
    <PageFrame title="Reviews" viewer={viewer} toolbar={<Toolbar viewer={viewer} />} back>
      <p className="dash-hint">
        {reviews.length ? `${reviews.length} so far, newest first.` : "None yet. Each one appears here as soon as a customer sends it."} A review marked “No, private” never appears on the site; the others do, as soon as they arrive. Take one off only for an insult or private details, never for a low rating.
      </p>
      {reviews.length > 0 && (
        <div className="dash-tablebox">
          <table className="dash-table">
            <thead>
              <tr>
                <th scope="col">Scent</th>
                <th scope="col">Stars</th>
                <th scope="col">Review</th>
                <th scope="col">May we publish it?</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    <strong>{titles.get(r.handle) ?? r.handle}</strong>
                    <span className="dash-hint block">{when(r.updatedAt)}</span>
                  </th>
                  <td>{r.rating}/5</td>
                  <td dir="auto" style={{ whiteSpace: "pre-line", minWidth: "16rem" }}>
                    {r.text || "—"}
                  </td>
                  <td>
                    {r.test ? "Test, never published" : MAY[r.publish]}
                    {r.name && (
                      <span className="dash-hint block" dir="auto">
                        {r.name}
                      </span>
                    )}
                    {!r.test && r.publish !== "no" && (
                      <form action={toggleReview} style={{ marginTop: 8 }}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="hide" value={r.hidden ? "0" : "1"} />
                        <button type="submit" className="dash-btn secondary small">
                          {r.hidden ? "Off the site · Put back" : "Take off the site"}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageFrame>
  );
}

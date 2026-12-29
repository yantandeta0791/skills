"""Cases for the docs check that the writing-docs skill copies into a repo."""
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

CHECK = Path(__file__).parent.parent / "skills/craft/writing-docs/template/tests/check_docs.py"
CSS = '<link rel="stylesheet" href="stylesheets/extra.css">'
EMBED = '<iframe src="diagrams/flow.html?embed=1&theme=dark"></iframe>'
VIEWER = '<meta name="generator" content="archify 3.5.0">'


class CheckDocs(unittest.TestCase):
    def check(self, files):
        """Run the check on a built site: one good page and diagram, plus `files`."""
        with tempfile.TemporaryDirectory() as tmp:
            script = Path(tmp, "tests/check_docs.py")
            script.parent.mkdir()
            shutil.copy(CHECK, script)
            for name, html in {"index.html": CSS + EMBED, "diagrams/flow.html": VIEWER, **files}.items():
                path = Path(tmp, "site", name)
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(html, encoding="utf-8")
            return subprocess.run([sys.executable, script], capture_output=True, text=True)

    def assertPasses(self, files):
        result = self.check(files)
        self.assertEqual(result.returncode, 0, result.stderr)

    def assertFails(self, files, message):
        result = self.check(files)
        self.assertNotEqual(result.returncode, 0, result.stdout)
        self.assertIn(message, result.stderr)

    def test_good_site(self):
        self.assertPasses({})

    def test_page_without_theme_css(self):
        self.assertPasses({"old.html": "<title>Redirecting</title>", "reports/cov.html": "<title>Coverage</title>"})

    def test_iframe_that_is_not_a_diagram(self):
        self.assertPasses({"api.html": "<title>API</title>", "p.html": CSS + '<iframe src="api.html"></iframe>'})

    def test_links_that_are_not_viewer_files(self):
        self.assertPasses({"404.html": '<a href="/repo/diagrams/page.html">a</a><a href="diagrams/">b</a>'})

    def test_diagram_page_without_theme_css(self):
        self.assertFails({"p.html": EMBED}, "theme CSS is not linked")

    def test_missing_diagram(self):
        self.assertFails({"p.html": CSS + '<iframe src="diagrams/no.html"></iframe>'}, "missing diagram")

    def test_missing_diagram_in_single_quotes(self):
        self.assertFails({"p.html": CSS + "<iframe src='diagrams/no.html'></iframe>"}, "missing diagram")

    def test_broken_viewer_link(self):
        self.assertFails({"p.html": CSS + '<a href="diagrams/no.html?theme=dark">Open</a>'}, "missing diagram")

    def test_no_diagram_at_all(self):
        self.assertFails({"index.html": CSS}, "no Archify diagram is embedded")


if __name__ == "__main__":
    unittest.main()

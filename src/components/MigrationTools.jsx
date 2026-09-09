import { importTopics } from "../services/api";

export default function MigrationTools({ topics, onImported }) {
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ topics }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "revise147-topics.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const importData = async event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.topics)) throw new Error("Invalid export file");
      await importTopics(data.topics);
      await onImported();
    } catch {
      window.alert("Unable to import this file.");
    }
  };
  return <div className="migration-tools"><button type="button" onClick={exportData}>Export data</button><label>Import data<input type="file" accept="application/json" onChange={importData}/></label></div>;
}
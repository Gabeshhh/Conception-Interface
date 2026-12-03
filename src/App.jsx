import { useEffect, useRef, useState } from "react";
import "./App.css";

const INITIAL_EQUIPMENTS = [
  {
    id: 1,
    name: "API-01",
    type: "Serveur",
    online: true,
    temperature: 42,
    usage: 65,
  },
  {
    id: 2,
    name: "DB-01",
    type: "Base de données",
    online: false,
    temperature: 0,
    usage: 0,
  },
  {
    id: 3,
    name: "GPU-01",
    type: "Calcul",
    online: true,
    temperature: 78,
    usage: 92,
  },
  {
    id: 4,
    name: "API-02",
    type: "Serveur",
    online: true,
    temperature: 54,
    usage: 37,
  },
  {
    id: 5,
    name: "CACHE-01",
    type: "Cache",
    online: true,
    temperature: 38,
    usage: 24,
  },
  {
    id: 6,
    name: "WORKER-01",
    type: "Traitement",
    online: false,
    temperature: 0,
    usage: 0,
  },
  {
    id: 7,
    name: "GPU-02",
    type: "Calcul",
    online: true,
    temperature: 65,
    usage: 88,
  },
  {
    id: 8,
    name: "DB-02",
    type: "Base de données",
    online: true,
    temperature: 45,
    usage: 56,
  },
];

const TEMP_ALERTE = 75;

function SkeletonCarte() {
  return (
    <div className="carte">
      <div className="skeleton skeleton-titre"></div>
      <div className="skeleton skeleton-valeur"></div>
    </div>
  );
}

export default function App() {
  const [equipments, setEquipments] = useState(INITIAL_EQUIPMENTS);
  const [selectedId, setSelectedId] = useState(1);
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [pageLoading, setPageLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setPageLoading(false), 3500);
    return () => clearTimeout(timer);
  }, []);

  function selectEquipment(id) {
    if (id === selectedId) return;
    setSelectedId(id);
    setDetailLoading(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDetailLoading(false), 600);
  }

  const selectedEquipment =
    equipments.find((eq) => eq.id === selectedId) ?? equipments[0];

  const filteredEquipments = equipments
    .filter((eq) => eq.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
    );

  const types = [...new Set(filteredEquipments.map((eq) => eq.type))].sort(
    (a, b) => a.localeCompare(b),
  );

  const onlineCount = equipments.filter((eq) => eq.online).length;
  const offlineCount = equipments.length - onlineCount;
  const alertCount = equipments.filter(
    (eq) => eq.online && eq.temperature > TEMP_ALERTE,
  ).length;

  function handleStatusChange(newStatus) {
    setEquipments((prev) =>
      prev.map((eq) =>
        eq.id === selectedId
          ? {
              ...eq,
              online: newStatus,
              temperature: newStatus ? 35 : 0,
              usage: newStatus ? 10 : 0,
            }
          : eq,
      ),
    );
  }

  return (
    <div>
      <h1>Dashboard supervision</h1>

      <div className="dashboard">
        <div className="zone-gauche">
          {pageLoading || detailLoading ? (
            <>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <SkeletonCarte key={n} />
              ))}
            </>
          ) : (
            <>
              <div className="carte">
                <p className="carte-titre">Nom équipement</p>
                <p className="carte-valeur">{selectedEquipment.name}</p>
              </div>

              <div className="carte">
                <p className="carte-titre">Type</p>
                <p className="carte-valeur">{selectedEquipment.type}</p>
              </div>

              <div className="carte">
                <p className="carte-titre">Température</p>
                <p
                  className={`carte-valeur ${
                    selectedEquipment.temperature > TEMP_ALERTE ? "alerte" : ""
                  }`}
                >
                  {selectedEquipment.temperature} °C
                </p>
              </div>

              <div className="carte">
                <p className="carte-titre">% d'utilisation</p>
                <p className="carte-valeur">{selectedEquipment.usage} %</p>
                <div className="barre">
                  <div
                    className="barre-remplie"
                    style={{ width: `${selectedEquipment.usage}%` }}
                  ></div>
                </div>
              </div>

              <div className="carte">
                <p className="carte-titre">État</p>
                <p className="carte-valeur etat">
                  <span
                    className={`pastille grande ${selectedEquipment.online ? "on" : "off"}`}
                  ></span>
                  {selectedEquipment.online ? "En ligne" : "Éteint"}
                </p>
              </div>

              <div className="carte actions">
                {selectedEquipment.online ? (
                  <button
                    className="btn-eteindre"
                    onClick={() => handleStatusChange(false)}
                  >
                    ⏻ Éteindre
                  </button>
                ) : (
                  <button
                    className="btn-lancer"
                    onClick={() => handleStatusChange(true)}
                  >
                    ▶ Lancer
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <div className="zone-droite">
          <input
            className="champ-recherche"
            type="text"
            placeholder="Rechercher un équipement..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="carte-d">
            <p className="carte-titre">Synthèse de l'état du parc</p>
            {pageLoading ? (
              <div className="synthese">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="skeleton skeleton-chiffre"></div>
                ))}
              </div>
            ) : (
              <div className="synthese">
                <div>
                  <strong className="txt-on">{onlineCount}</strong>
                  <span>En ligne</span>
                </div>
                <div>
                  <strong className="txt-off">{offlineCount}</strong>
                  <span>Éteints</span>
                </div>
                <div>
                  <strong className={alertCount > 0 ? "txt-off" : ""}>
                    {alertCount}
                  </strong>
                  <span>Alertes</span>
                </div>
              </div>
            )}
          </div>

          <div className="carte-d">
            <div className="liste-entete">
              <p className="carte-titre">Liste des équipements</p>
            </div>

            {pageLoading ? (
              <div className="liste-equipements">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="skeleton skeleton-ligne"></div>
                ))}
              </div>
            ) : (
              <div className="liste-equipements">
                {types.length === 0 && (
                  <p className="liste-vide">Aucun équipement trouvé</p>
                )}

                {types.map((type) => (
                  <div key={type} className="groupe">
                    <p className="groupe-titre">{type}</p>
                    {filteredEquipments
                      .filter((eq) => eq.type === type)
                      .map((equipement) => (
                        <button
                          key={equipement.id}
                          className={`btn-equipement ${
                            equipement.id === selectedId ? "actif" : ""
                          }`}
                          onClick={() => selectEquipment(equipement.id)}
                        >
                          <span
                            className={`pastille ${equipement.online ? "on" : "off"}`}
                          ></span>
                          {equipement.name}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

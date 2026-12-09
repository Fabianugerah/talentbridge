"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { ArrowRight, Check } from "lucide-react";

const interests = [
    "Technology",
    "Business",
    "Marketing",
    "Administration",
    "Data analysis",
    "Operations",
    "Creative work",
    "Research",
];

const skills = [
    "Problem solving",
    "Communication",
    "Analytical thinking",
    "Creativity",
    "Information management",
    "Adaptability",
    "Teamwork",
    "Decision making",
];

export default function Profile() {
    // Personal information
    const [name, setName] = useState("");
    const [education, setEducation] = useState("");
    const [institution, setInstitution] = useState("");
    const [major, setMajor] = useState("");
    const [graduationYear, setGraduationYear] = useState("");
    const [experience, setExperience] = useState("");

    // Interests and skills
    const [selected, setSelected] = useState<string[]>([]);
    const [chosen, setChosen] = useState<string[]>([]);

    // Save status
    const [saved, setSaved] = useState(false);
    const [message, setMessage] = useState("");

    // Load profile data
    useEffect(() => {
        async function loadProfile() {
            try {
                const response = await fetch("/api/profile");

                if (!response.ok) return;

                const data = await response.json();

                if (data.user?.name) {
                    setName(data.user.name);
                }

                if (data.profile) {
                    setEducation(data.profile.educationLevel || "");
                    setInstitution(data.profile.institution || "");
                    setMajor(data.profile.major || "");
                    setGraduationYear(
                        data.profile.graduationYear?.toString() || ""
                    );
                    setExperience(data.profile.experience || "");

                    setSelected(
                        Array.isArray(data.profile.interestAreas)
                            ? data.profile.interestAreas
                            : []
                    );

                    setChosen(
                        Array.isArray(data.profile.selfReportedSkills)
                            ? data.profile.selfReportedSkills
                            : []
                    );
                }
            } catch (error) {
                console.error("Failed to load profile:", error);
            }
        }

        loadProfile();
    }, []);

    // Select or unselect an item
    const toggle = (
        value: string,
        items: string[],
        setter: (value: string[]) => void
    ) => {
        setter(
            items.includes(value)
                ? items.filter((item) => item !== value)
                : [...items, value]
        );

        setSaved(false);
        setMessage("");
    };

    // Save profile data
    async function save() {
        try {
            setSaved(false);
            setMessage("Saving profile...");

            const response = await fetch("/api/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    fullName: name,
                    educationLevel: education,
                    institution,
                    major,
                    graduationYear,
                    experience,
                    interestAreas: selected,
                    selfReportedSkills: chosen,
                }),
            });

            if (response.status === 401) {
                setMessage(
                    "Please sign in first to save your profile."
                );
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Failed to save profile."
                );
            }

            setMessage("Your profile has been saved successfully.");
            setSaved(true);
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        }
    }

    return (
        <AppShell>
            <div className="page-heading">
                <div>
                    <span className="eyebrow">
                        GET TO KNOW YOURSELF
                    </span>

                    <h1>Your profile & interests</h1>

                    <p>
                        Tell us about your background. This helps us
                        choose relevant starting cases and understand
                        your interests.
                    </p>
                </div>
            </div>

            <div className="profile-grid">
                {/* Personal and Education Information */}
                <section className="panel">
                    <div className="panel-head">
                        <div>
                            <h3>Personal & education</h3>
                            <p>Your starting point</p>
                        </div>
                    </div>

                    <div className="form-field">
                        <label>Full name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                setSaved(false);
                            }}
                            placeholder="Enter your full name"
                        />
                    </div>

                    <div className="form-field">
                        <label>Education level</label>
                        <select
                            value={education}
                            onChange={(e) => {
                                setEducation(e.target.value);
                                setSaved(false);
                            }}
                        >
                            <option value="" disabled>
                                Select education level
                            </option>
                            <option value="High school / Vocational school">
                                High school / Vocational school
                            </option>
                            <option value="Diploma / Applied Bachelor">
                                Diploma / Applied Bachelor
                            </option>
                            <option value="Bachelor degree">
                                Bachelor degree
                            </option>
                            <option value="Master degree">
                                Master degree
                            </option>
                            <option value="Other">
                                Other
                            </option>
                        </select>
                    </div>

                    <div className="form-field">
                        <label>Institution</label>
                        <input
                            type="text"
                            value={institution}
                            onChange={(e) => {
                                setInstitution(e.target.value);
                                setSaved(false);
                            }}
                            placeholder="Enter your school or institution"
                        />
                    </div>

                    <div className="form-field">
                        <label>Major / Study program</label>
                        <input
                            type="text"
                            value={major}
                            onChange={(e) => {
                                setMajor(e.target.value);
                                setSaved(false);
                            }}
                            placeholder="Enter your major or study program"
                        />
                    </div>

                    <div className="form-field">
                        <label>Graduation year</label>
                        <input
                            type="number"
                            min="1900"
                            max="2100"
                            step="1"
                            value={graduationYear}
                            onChange={(e) => {
                                setGraduationYear(e.target.value);
                                setSaved(false);
                            }}
                            placeholder="Example: 2030"
                        />
                    </div>

                    <div className="form-field">
                        <label>
                            Experience, projects, or activities
                        </label>

                        <textarea
                            placeholder="For example: academic projects, internships, organization, part-time work..."
                            value={experience}
                            onChange={(e) => {
                                setExperience(e.target.value);
                                setSaved(false);
                            }}
                        />
                    </div>
                </section>

                {/* Interests and Skills */}
                <section className="panel">
                    <div className="panel-head">
                        <div>
                            <h3>Areas you want to explore</h3>
                            <p>
                                Select more than one if you're curious
                            </p>
                        </div>
                    </div>

                    <div className="tag-list">
                        {interests.map((item) => (
                            <button
                                type="button"
                                key={item}
                                className={`tag ${
                                    selected.includes(item)
                                        ? "selected"
                                        : ""
                                }`}
                                onClick={() =>
                                    toggle(item, selected, setSelected)
                                }
                            >
                                {selected.includes(item) && (
                                    <Check
                                        size={11}
                                        style={{
                                            display: "inline",
                                            marginRight: 4,
                                        }}
                                    />
                                )}

                                {item}
                            </button>
                        ))}
                    </div>

                    <div className="divider-line" />

                    <div
                        className="panel-head"
                        style={{ marginTop: 20 }}
                    >
                        <div>
                            <h3>Skills you identify with</h3>

                            <p>
                                Self-reported skills — these are not
                                verified assessment results.
                            </p>
                        </div>
                    </div>

                    <div className="tag-list">
                        {skills.map((item) => (
                            <button
                                type="button"
                                key={item}
                                className={`tag ${
                                    chosen.includes(item)
                                        ? "selected"
                                        : ""
                                }`}
                                onClick={() =>
                                    toggle(item, chosen, setChosen)
                                }
                            >
                                {chosen.includes(item) && (
                                    <Check
                                        size={11}
                                        style={{
                                            display: "inline",
                                            marginRight: 4,
                                        }}
                                    />
                                )}

                                {item}
                            </button>
                        ))}
                    </div>
                </section>
            </div>

            {/* Save Button */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: 18,
                }}
            >
                <button
                    type="button"
                    className="btn-primary"
                    onClick={save}
                >
                    Save profile
                    <ArrowRight size={15} />
                </button>
            </div>

            {/* Save Message */}
            {message && (
                <p
                    className="muted"
                    style={{ marginTop: 12 }}
                >
                    {message}
                </p>
            )}

            {/* Success Notice */}
            {saved && (
                <div className="notice">
                    Profile details are ready. Next, complete a
                    simulation so TalentBridge can begin building
                    evidence of your competencies.
                </div>
            )}
        </AppShell>
    );
}

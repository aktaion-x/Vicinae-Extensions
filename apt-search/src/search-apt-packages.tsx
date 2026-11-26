
import {
	Action,
	ActionPanel,
	Icon,
	List,
} from "@vicinae/api";

import { useEffect, useState } from "react";
import {
	AptPackage,
	searchPackages,
} from "./apt";

export default function SearchAptPackages() {
	const [query, setQuery] = useState("");
	const [packages, setPackages] = useState<AptPackage[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string>();

	useEffect(() => {
		let cancelled = false;

		if (!query.trim()) {
			setPackages([]);
			setError(undefined);
			return;
		}

		const timer = setTimeout(async () => {
			setLoading(true);
			setError(undefined);

			try {
				const results = await searchPackages(query);

				if (!cancelled) {
					setPackages(results);
				}
			} catch (err) {
				if (!cancelled) {
					setPackages([]);
					setError(
						err instanceof Error
							? err.message
							: "Unable to search APT packages."
					);
				}
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		}, 200);

		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [query]);

	return (
		<List
			isLoading={loading}
			searchBarPlaceholder="Search APT packages..."
			onSearchTextChange={setQuery}
			throttle
		>
			{error ? (
				<List.EmptyView
					icon={Icon.Warning}
					title="APT search failed"
					description={error}
				/>
			) : query.trim() && !loading && packages.length === 0 ? (
				<List.EmptyView
					icon={Icon.MagnifyingGlass}
					title="No packages found"
					description="Try another package name or keyword."
				/>
			) : (
				packages.map((pkg) => (
					<List.Item
						key={pkg.name}
						title={pkg.name}
						subtitle={pkg.description}
						icon={Icon.Box}
						accessories={[
							{
								text: pkg.installed
									? `Installed${pkg.installedVersion
										? ` · ${pkg.installedVersion}`
										: ""}`
									: "Available",
								icon: pkg.installed
									? Icon.CheckCircle
									: Icon.Download,
							},
						]}
						actions={
							<ActionPanel>
								<Action.CopyToClipboard
									title="Copy Install Command"
									content={`sudo apt-get install ${pkg.name}`}
									icon={Icon.CopyClipboard}
								/>

								<Action.Open
									title="Install Package"
									icon={Icon.Terminal}
									target="kitty"
								// shortcut={}
								// command={`sudo apt-get install -- ${pkg.name}`}
								/>

								<Action.CopyToClipboard
									title="Copy Package Name"
									content={pkg.name}
									icon={Icon.CopyClipboard}
								/>

							</ActionPanel>
						}
					/>
				))
			)}
		</List>
	);
}

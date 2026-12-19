export default function Tags({ items }) {
    return (
        <ul className="tags" aria-label="Technologies and skills">
            {items.map(item => <li key={item}>{item}</li>)}
        </ul>
    );
}

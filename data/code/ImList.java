import java.util.ArrayList;
import java.util.Comparator;
import java.util.Iterator;
import java.util.List;
import java.util.stream.Stream;

// Practice version of the course's immutable list. The course supplies its own
// ImList in the semester; method names below match the ones used in past papers.
class ImList<E> implements Iterable<E> {
    private final List<E> elems;

    ImList() {
        this.elems = new ArrayList<E>();
    }

    ImList(List<? extends E> list) {
        this.elems = new ArrayList<E>(list);
    }

    static <E> ImList<E> of() {
        return new ImList<E>();
    }

    static <E> ImList<E> of(List<? extends E> list) {
        return new ImList<E>(list);
    }

    ImList<E> add(E elem) {
        ImList<E> newList = new ImList<E>(this.elems);
        newList.elems.add(elem);
        return newList;
    }

    ImList<E> addAll(List<? extends E> list) {
        ImList<E> newList = new ImList<E>(this.elems);
        newList.elems.addAll(list);
        return newList;
    }

    ImList<E> addAll(ImList<? extends E> list) {
        ImList<E> newList = new ImList<E>(this.elems);
        newList.elems.addAll(list.elems);
        return newList;
    }

    E get(int index) {
        return this.elems.get(index);
    }

    int indexOf(Object obj) {
        return this.elems.indexOf(obj);
    }

    boolean isEmpty() {
        return this.elems.isEmpty();
    }

    int size() {
        return this.elems.size();
    }

    ImList<E> remove(int index) {
        ImList<E> newList = new ImList<E>(this.elems);
        newList.elems.remove(index);
        return newList;
    }

    ImList<E> set(int index, E elem) {
        ImList<E> newList = new ImList<E>(this.elems);
        newList.elems.set(index, elem);
        return newList;
    }

    ImList<E> sort(Comparator<? super E> cmp) {
        ImList<E> newList = new ImList<E>(this.elems);
        newList.elems.sort(cmp);
        return newList;
    }

    // Not in the course's ImList: past papers say "assume ImList has stream()".
    Stream<E> stream() {
        return this.elems.stream();
    }

    @Override
    public Iterator<E> iterator() {
        return this.elems.iterator();
    }

    @Override
    public String toString() {
        return this.elems.toString();
    }
}
